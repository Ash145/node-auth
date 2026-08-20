import dotenv from "dotenv";
import app from "./app";
import { connectDB } from "./config/db";
import http from "http";

dotenv.config();

export const startServer = async() => {
    await connectDB();
    const server = http.createServer(app);

    server.listen(process.env.PORT, () => {
        console.log(`Server running in ${process.env.NODE_ENV} mode on port ${process.env.PORT}`);
    });
};

startServer().catch((err) => {
    console.error("Error starting server: ", err);
    process.exit(1);
});