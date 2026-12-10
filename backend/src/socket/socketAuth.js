
import jwt from "jsonwebtoken";

function socketAuth(socket, next) {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error("Authentication error"));
  }

  try {
    socket.data.user = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
}

export default socketAuth;
