import ZKLib from 'zklib-js';

const testConnection = async () => {
    // Replace with your device IP and Port
    const ip = '192.168.1.201'; // Default example, user might need to change this
    const port = 4370;

    console.log(`Attempting to connect to ZKTeco device at ${ip}:${port}...`);

    const zk = new ZKLib(ip, port, 10000, 4000);

    try {
        await zk.createSocket();
        console.log('Socket created successfully!');

        const info = await zk.getInfo();
        console.log('Device Info:', info);
        console.log('Hello World from ZKTeco Device!');

    } catch (error) {
        console.error('Connection failed:', error);
    } finally {
        // Disconnect if needed, although simple scripts usually just exit
        try {
            await zk.disconnect();
            console.log('Disconnected');
        } catch (e) {
            // Ignore disconnect errors
        }
    }
};

testConnection();
