
import Workspace from "../models/Workspace.js";

const workspaceHandler = (io, socket) => {

    const joinRoom = (userId, workspaceId) => {
        Workspace.findOne({
            _id: workspaceId,
            members: userId
        })
        .then((result) => {
            if (!result) {
                socket.emit("workspace_error", "User is not a member of this workspace");
                return;
            }

            socket.join(`workspace:${workspaceId}`);
        });
    };

    const leaveRoom = (userId, workspaceId) => {
        Workspace.findOne({
            _id: workspaceId,
            members: userId
        })
        .then((isValidUser) => {
            if (!isValidUser) {
                socket.emit("workspace_error", "User is not a member of this workspace");
                return;
            }

            socket.leave(`workspace:${workspaceId}`);
        });
    };

    const broadCastEvent = (workspaceId, eventType, metaData) => {
        io.to(`workspace:${workspaceId}`).emit(eventType, metaData);
    };

    socket.on("join_workspace", (workspaceId) => {
        joinRoom(socket.data.user.userId, workspaceId);
    });

    socket.on("leave_workspace", (workspaceId) => {
        leaveRoom(socket.data.user.userId, workspaceId);
    });

};

export default workspaceHandler;
