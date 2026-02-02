import { Request, Response } from 'express';
import { syncZkData, addUserToDevice } from '../services/zkServices';

export const syncAttendance = async (req: Request, res: Response) => {
    try {
        console.log('Starting manual sync...');
        const result = await syncZkData();
        res.status(200).json(result);
    } catch (error: any) {
        console.error('Sync failed:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to sync with device',
            error: error.message
        });
    }
};

export const addUser = async (req: Request, res: Response) => {
    try {
        const { userId, name } = req.body;

        if (!userId || !name) {
            res.status(400).json({ success: false, message: 'userId and name are required' });
            return;
        }

        console.log(`Request to add employee: ${userId} - ${name}`);
        const result = await addUserToDevice(parseInt(userId), name);
        res.status(200).json(result);

    } catch (error: any) {
        console.error('Add Employee failed:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add employee to device',
            error: error.message
        });
    }
};
