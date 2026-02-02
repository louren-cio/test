import { prisma } from '../lib/prisma';
import ZKLib from 'zklib-js';

// Define types for ZK Data
interface ZKLog {
    deviceUserId: string;
    recordTime: string | Date;
    status?: number;
    [key: string]: any;
}

interface SyncResult {
    success: boolean;
    message?: string;
    error?: string;
    newLogs?: number;
    count?: number;
}

export const syncZkData = async (): Promise<SyncResult> => {
    const ip = process.env.ZK_HOST || '192.168.1.196'; // to be changed according to sir alfred
    const port = parseInt(process.env.ZK_PORT || '4370');

    let zk: any;

    try {
        console.log(`[ZK] Connecting to ${ip}:${port}...`);

        // ZkLib-js often requires direct instantiation
        zk = new ZKLib(ip, port, 10000, 4000);

        await zk.createSocket();

        const info = await zk.getInfo();
        console.log(`[ZK] Connected! Serial: ${info.serialNumber}`);

        let logs: any = await zk.getAttendances();

        // Safety checks
        if (!logs) return { success: true, message: "No logs found on device.", count: 0 };

        // Handle different return formats from the library
        if (!Array.isArray(logs)) {
            if (logs.data && Array.isArray(logs.data)) {
                logs = logs.data;
            } else {
                return { success: false, error: "Invalid data format received from device" };
            }
        }

        const validLogs: ZKLog[] = logs;

        // Sort: Oldest -> Newest (Crucial for logic flow)
        validLogs.sort((a, b) => new Date(a.recordTime).getTime() - new Date(b.recordTime).getTime());

        let newCount = 0;

        for (const log of validLogs) {
            if (!log.deviceUserId || !log.recordTime) continue;

            const recordTime = new Date(log.recordTime);
            const zkUserId = parseInt(log.deviceUserId);
            const deviceStatus = log.status || 0; // The actual button pressed (0=In, 1=Out)

            // 1. Ensure Employee Exists
            const employee = await prisma.employee.upsert({
                where: { zkId: zkUserId },
                update: {},
                create: { zkId: zkUserId, name: `Employee ${zkUserId}` },
            });

            // 2. Fetch Last Log to prevent duplicates/spam
            const lastLog = await prisma.attendanceLog.findFirst({
                where: { employeeId: employee.id },
                orderBy: { timestamp: 'desc' }
            });

            // --- LOGIC: PREVENT DUPLICATE STATUS ---
            if (lastLog) {
                // A. Debounce check (1 minute)
                const diffMs = recordTime.getTime() - lastLog.timestamp.getTime();
                const diffMinutes = diffMs / (1000 * 60);

                if (diffMinutes < 1) {
                    continue;
                }

                // B. Duplicate Status Check (Start -> Start is invalid)
                if (lastLog.status === deviceStatus) {
                    // console.log(`   Skipping duplicate status (${deviceStatus}) for User ${zkUserId}`);
                    continue;
                }
            }

            // 3. Check for exact duplicate timestamp in DB
            const exists = await prisma.attendanceLog.findUnique({
                where: {
                    timestamp_employeeId: {
                        timestamp: recordTime,
                        employeeId: employee.id
                    }
                }
            });

            if (!exists) {
                await prisma.attendanceLog.create({
                    data: {
                        timestamp: recordTime,
                        employeeId: employee.id,
                        status: deviceStatus,
                    },
                });
                newCount++;
            }
        }

        console.log(`[ZK] Sync Complete. Saved ${newCount} new logs.`);
        return { success: true, newLogs: newCount };

    } catch (error: any) {
        console.error('[ZK] Error:', error);
        throw new Error(`Sync Error: ${error.message || error}`);
    } finally {
        if (zk) {
            try {
                await zk.disconnect();
            } catch (e) {
                // Ignore disconnect errors
            }
        }
    }
};

export const addUserToDevice = async (userId: number, name: string): Promise<SyncResult> => {
    const ip = process.env.ZK_HOST || '192.168.1.196'; // to be changed according to sir alfred
    const port = parseInt(process.env.ZK_PORT || '4370');

    let zk: any;

    try {
        console.log(`[ZK] Connecting to ${ip}:${port} to add employee...`);
        zk = new ZKLib(ip, port, 10000, 4000);
        await zk.createSocket();

        // userId: The internal ID in the device database (usually numeric)
        // uid: The number usually shown on the screen (often same as userId)
        // name: The display name
        // password: "" (empty)
        // role: 0 (User) or 14 (Admin)
        // cardno: 0 (default)

        await zk.setUser(userId, userId, name, "", 0, 0);

        console.log(`[ZK] Added User ${userId} (${name}) to device.`);
        return { success: true, message: `User ${name} added to device.` };

    } catch (error: any) {
        console.error('[ZK] Add User Error:', error);
        throw new Error(`Failed to add employee: ${error.message || error}`);
    } finally {
        if (zk) {
            try { await zk.disconnect(); } catch (e) { }
        }
    }
};