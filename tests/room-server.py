"""Loopback-only signalling and directory for tests/rooms.mjs (Python websockets)."""
import asyncio,json,struct
from websockets.exceptions import ConnectionClosed
from urllib.parse import urlparse,parse_qs
from websockets.asyncio.server import serve
peers={}
subs=set()
async def signal(ws):
    client=parse_qs(urlparse(ws.request.path).query)['id'][0]
    if client in peers:
        await ws.send('{"type":"ID-TAKEN"}')
        return
    peers[client]=ws
    try:
        await ws.send('{"type":"OPEN"}')
        async for raw in ws:
            m=json.loads(raw)
            if m['type']=='HEARTBEAT':continue
            dest=m.get('dst')
            m['src']=client
            if dest in peers:await peers[dest].send(json.dumps(m))
            elif m['type']=='OFFER':await ws.send(json.dumps(dict(type='EXPIRE',src=dest,dst=client)))
    finally:peers.pop(client,None)
async def directory(ws):
    try:
        async for msg in ws:
            if msg[0]==16:await ws.send(bytes([32,2,0,0]))
            if msg[0]==130:subs.add(ws)
            if msg[0]==48:
                for s in list(subs):
                    try:await s.send(msg)
                    except ConnectionClosed:subs.discard(s)
    finally:subs.discard(ws)
# Loopback STUN binding reply so isolated test browsers can gather ICE candidates.
class Binding(asyncio.DatagramProtocol):
    def connection_made(self,t):self.transport=t
    def datagram_received(self,msg,address):
        host,port=address
        if host=='127.0.0.1' and msg[:2]==b'\x00\x01' and len(msg)>=20:
            response=struct.pack('!HH',257,12)+msg[4:20]+struct.pack('!HHHHI',32,8,1,port^0x2112,0x7f000001^0x2112a442)
            self.transport.sendto(response,address)
async def main():
    await asyncio.get_running_loop().create_datagram_endpoint(Binding,local_addr=('127.0.0.1',3478))
    async with serve(signal,'127.0.0.1',8777,max_size=16000000),serve(directory,'127.0.0.1',8778,subprotocols=['mqtt']):
        await asyncio.Future()
asyncio.run(main())
