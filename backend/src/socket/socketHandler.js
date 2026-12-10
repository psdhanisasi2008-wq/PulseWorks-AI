
import workspaceHandler from "./workspaceHandler.js";

const socketHandler = (io) => {
    io.on("connection", (socket) => {

        console.log("A user connected with id: " + socket.id);

        const userId = socket.data.user.userId;

        socket.join(`user:${userId}`);

        workspaceHandler(io, socket);

        socket.on("send_message", (data) => {
            console.log("Message received:", data);

            socket.emit("receive_message", {
                response: "Message received successfully",
                data
            });
        });

        socket.on("disconnect", () => {
            console.log("A user disconnected with id: " + socket.id);
        });

    });
};

export default socketHandler;
