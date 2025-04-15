const socket = io()

const {Engine, Body, Bodies, Composite, Vector} = Matter 

new p5(p5=>{

    const playerSize = 50
    let onlinePlayers = []
    let engine
    let localPLayer = Bodies.circle(200, 200, playerSize/2)
    let localGameState = {
        x: localPLayer.position.x,
        y: localPLayer.position.y,
        update: function(){
            this.x = localPLayer.position.x
            this.y = localPLayer.position.y
        }
    }
    let localGraphic = {
        x: localPLayer.position.x,
        y: localPLayer.position.y,
        d: playerSize,
        display: function(){
            p5.push()
            p5.noStroke()
            p5.translate(-playerSize/2, -playerSize/2)
            p5.fill(255)
            p5.circle(this.x, this.y, this.d)
            p5.pop()
        },
        update: function(){
            this.x = localPLayer.position.x
            this.y = localPLayer.position.y
        }
    }

    socket.on('gaming', obj=>{
        let pushToggle = false

        for(let i = onlinePlayers.length-1; i >= 0; i--){
            if(onlinePlayers[i].id == obj.id){
                pushToggle = true

                onlinePlayers[i].x = obj.x,
                onlinePlayers[i].y = obj.y
            }
        }
        if(!pushToggle){
            onlinePlayers.push({
                ...obj,
                display: function(){
                    p5.push()
                    p5.noStroke()
                    p5.translate(-playerSize/2, -playerSize/2)
                    p5.fill(255)
                    p5.circle(this.x, this.y, playerSize)
                    p5.pop()
                }
            })
        }
    })

    socket.on('quitting', onlineId=>{
        for(let i = onlinePlayers.length-1; i >= 0; i--){
            if(onlinePlayers[i].id == onlineId){
                onlinePlayers.splice(i, 1)
            }
        }
    })

    p5.preload=()=>{
        p5.frameRate(60)
    }
    p5.setup=()=>{
        p5.createCanvas(window.innerWidth, window.innerHeight)

        engine = Engine.create()
        engine.gravity = Vector.create(0, 0)

        Composite.add(engine.world, localPLayer)
    }
    p5.draw=()=>{
        p5.background(25)

        if(p5.keyIsDown(65)){
            localPLayer.position.x -= 0.1
        }
        if(p5.keyIsDown(68)){
            localPLayer.position.x += 0.1
        }
        if(p5.keyIsDown(83)){
            localPLayer.position.y += 0.1
        }
        if(p5.keyIsDown(87)){
            localPLayer.position.y -= 0.1
        }

        localGameState.update()
        localGraphic.update()
        localGraphic.display()

        for(let i = onlinePlayers.length-1; i >= 0; i--){
            onlinePlayers[i].display()
        }

        Engine.update(engine)

        if(socket.id){
            socket.emit('gaming', {
                id: socket.id,
                x: localGameState.x,
                y: localGameState.y
            })
        }
    }
})



