import express from 'express'
import { Server } from 'socket.io'
import path from 'node:path'
import cluster from 'node:cluster'
import { availableParallelism } from 'node:os'
import { createServer } from 'node:http'

if(cluster.isPrimary){
    const numCPUs = availableParallelism()
    for(let i = 0; i < numCPUs; i++){
        cluster.fork({
            PORT: 3000+i
        })
    }
}else{
    const rootDir = process.cwd()

    const app = express()
    const server = createServer(app)
    const io = new Server(server)

    server.listen(process.env.PORT)

    app.set('view engine', 'ejs')
    app.set('views', path.join(rootDir, './client'))
    app.use(express.static(path.join(rootDir, './client')))

    app.get('/', (req, res)=>{
        return res.render('game')
    })

    io.on('connection', socket=>{
        socket.on('gaming', obj=>{
            socket.broadcast.emit('gaming', obj)
        })

        socket.on('disconnecting', reason=>{
            socket.broadcast.emit('quitting', socket.id)
        })
    })
}



