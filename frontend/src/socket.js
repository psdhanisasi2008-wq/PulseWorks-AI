
import { io } from "socket.io-client";

const socket = io("https://pulseworks-ai-obv7.onrender.com", {
    autoConnect: false
});

export default socket;
