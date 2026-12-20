import express from "express"
import dotenv from "dotenv"
import connectDB from "./config/db.js"
dotenv.config({override: true})
import cors from "cors"
import cookieParser from "cookie-parser"
import authRouter from "./routes/auth.route.js"
import agentRouter from "./routes/agent.routes.js"
import chatRouter from "./routes/chat.routes.js"
import { getMcpTools } from "./mcp/langgraph-mcp.js"
import integrationRouter from "./routes/integration.routes.js"
import paymentRouter from "./routes/payment.route.js"


const app = express()

const port = process.env.PORT || 5000

app.use(express.json())
app.use(cors({
    origin:process.env.FRONTEND_URL || "http://localhost:5173",
    credentials:true
}))

app.use(cookieParser())

app.use("/api/auth",authRouter)
app.use("/api/agent",agentRouter)
app.use("/api/chat",chatRouter)
app.use("/api/integrations",integrationRouter)
app.use("/api/payment",paymentRouter)
app.listen(port, () =>{
    connectDB()
    console.log("Server started at ",port)
})