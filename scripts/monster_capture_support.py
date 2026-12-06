"""Local-input support for the reproducible native monster capture."""
import os,hashlib,json,math
from pathlib import Path
from PIL import Image,ImageDraw
from pyboy import PyBoy
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path(os.environ['LADX_SOURCE']).expanduser().resolve()
ROM=SOURCE/'azle-r2.gbc'
STATE=Path(os.environ['LADX_STATE']).expanduser().resolve()
HASH='5dee5816ed9b46cfc4a2d94f275e555dd3c5080eca00ded975a41a881a6d4c06'
def address(bank,cpu):return bank*0x4000+cpu-0x4000
def palettes(p,reg,data):
 old=p.memory[reg];raw=[]
 for n in range(64):p.memory[reg]=n;raw.append(p.memory[data])
 p.memory[reg]=old
 return [tuple(round((((raw[n]|raw[n+1]<<8)>>shift)&31)*255/31) for shift in (0,5,10)) for n in range(0,64,2)]
def tile(data,index,attr,colors,unsigned=False):
 offset=index*16 if unsigned else 0x1000+(index if index<128 else index-256)*16
 raw=data[(attr>>3)&1][offset:offset+16];im=Image.new('RGBA',(8,8));px=im.load()
 for y in range(8):
  for x in range(8):
   sx=7-x if attr&32 else x;sy=7-y if attr&64 else y
   n=((raw[sy*2]>>(7-sx))&1)|(((raw[sy*2+1]>>(7-sx))&1)<<1)
   px[x,y]=(*colors[(attr&7)*4+n],255)
 return im
def vram(p):return [bytes(p.memory[b,0x8000:0x9fff])+bytes([p.memory[b,0x9fff]]) for b in range(2)]
def oam(p):return [tuple(p.memory[0xfe00+i:0xfe04+i]) for i in range(0,160,4)]
def sprite_piece(entry,data,colors):
 y,x,index,attr=entry;im=Image.new('RGBA',(8,16));px=im.load();index&=254
 raw=data[(attr>>3)&1][index*16:index*16+32]
 for yy in range(16):
  for xx in range(8):
   sx=7-xx if attr&32 else xx;sy=15-yy if attr&64 else yy
   n=((raw[sy*2]>>(7-sx))&1)|(((raw[sy*2+1]>>(7-sx))&1)<<1)
   if n:px[xx,yy]=(*colors[(attr&7)*4+n],255)
 return im
