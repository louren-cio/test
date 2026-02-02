import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password, role, zkId, department, position, contactNumber, employeeNumber, branch, hireDate } = req.body;

        if (!name || !email || !password) {
            res.status(400).json({ success: false, message: 'Name, email, and password are required' });
            return;
        }

        const existingUser = await prisma.employee.findFirst({
            where: {
                OR: [
                    { email },
                    { zkId: zkId ? parseInt(zkId) : undefined },
                    { employeeNumber: employeeNumber || undefined }
                ]
            }
        });

        if (existingUser) {
            res.status(400).json({ success: false, message: 'User with this email, zkId, or employee number already exists' });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.employee.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role || 'USER',
                zkId: zkId ? parseInt(zkId) : null,
                department: department || null,
                position: position || null,
                contactNumber: contactNumber || null,
                employeeNumber: employeeNumber || null,
                branch: branch || null,
                hireDate: hireDate ? new Date(hireDate) : null,
            }
        });

        res.status(201).json({ success: true, message: 'Employee registered successfully', employee: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, department: newUser.department, position: newUser.position, branch: newUser.branch } });

    } catch (error: any) {
        console.error('Registration failed:', error);
        res.status(500).json({ success: false, message: 'Registration failed', error: error.message });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ success: false, message: 'Email and password are required' });
            return;
        }

        const employee = await prisma.employee.findFirst({
            where: { email }
        });

        if (!employee || !employee.password) {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
            return;
        }

        const isPasswordValid = await bcrypt.compare(password, employee.password);

        if (!isPasswordValid) {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
            return;
        }

        // Role-based access control: Only ADMIN and HR can access the web app
        if (employee.role !== 'ADMIN' && employee.role !== 'HR') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Only administrators and HR personnel can access this system.'
            });
            return;
        }

        const token = jwt.sign(
            { employeeId: employee.id, role: employee.role, name: employee.name },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            employee: {
                id: employee.id,
                name: employee.name,
                email: employee.email,
                role: employee.role
            }
        });

    } catch (error: any) {
        console.error('Login failed:', error);
        res.status(500).json({ success: false, message: 'Login failed', error: error.message });
    }
};
