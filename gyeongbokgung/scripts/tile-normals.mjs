// Run the production vertex shaders. WebGL2 transform feedback gives us the
// lighting normal and both displaced positions without quantizing to RGB.
import assert from 'node:assert/strict'
import {Matrix3,Vector3} from 'three'

function probe({shaders,cases}){
  const gl=document.createElement('canvas').getContext('webgl2')
  if(!gl)throw Error('WebGL 2 필요')
  const prefix=`#version 300 es
    #define USE_INSTANCING
    #define attribute in
    #define varying out
    precision highp float;
    precision highp int;
    uniform mat4 modelMatrix,modelViewMatrix,projectionMatrix;
    uniform vec3 cameraPosition;
    in mat4 instanceMatrix;
    in vec3 position,normal;
    in vec2 uv;
  `
  function shader(kind,source){
    const s=gl.createShader(kind)
    gl.shaderSource(s,source)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    return s
  }
  const fragment=shader(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 c; void main(){c=vec4(1.);}')
  // A known full-height sample in every layer exercises the actual tile
  // displacement branch. Use a local origin to retain sub-mm precision.
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,1,1,32,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4*32).fill(255))
  const buf=gl.createBuffer()
  gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,buf)
  gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,28,gl.STREAM_READ)
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,buf)
  gl.enable(gl.RASTERIZER_DISCARD)
  return shaders.map((source,index)=>{
    const program=gl.createProgram()
    gl.attachShader(program,shader(gl.VERTEX_SHADER,prefix+source))
    gl.attachShader(program,fragment)
    gl.transformFeedbackVaryings(program,index?['gl_Position']:['gl_Position','vNormal'],gl.INTERLEAVED_ATTRIBS)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    for(const name of ['modelMatrix','modelViewMatrix','projectionMatrix']){
      gl.uniformMatrix4fv(gl.getUniformLocation(program,name),false,[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])
    }
    const loc=k=>gl.getAttribLocation(program,k)
    const base=loc('instanceMatrix')
    gl.vertexAttrib2f(loc('iUv'),0,0)
    gl.vertexAttrib4f(loc('iInk'),1,1,1,0)
    gl.vertexAttrib2f(loc('uv'),.25,.25)
    gl.vertexAttrib3f(loc('position'),0,0,0)
    return cases.map(({matrix,n,tex})=>{
      for(let i=0;i<4;i++)gl.vertexAttrib4fv(base+i,matrix.slice(i*4,i*4+4))
      gl.vertexAttrib3fv(loc('normal'),n)
      gl.vertexAttrib4f(loc('ink'),1,1,1,tex/255)
      gl.beginTransformFeedback(gl.POINTS)
      gl.drawArrays(gl.POINTS,0,1)
      gl.endTransformFeedback()
      const data=new Float32Array(index?4:7)
      gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,data)
      const error=gl.getError()
      if(error!==gl.NO_ERROR)throw Error('transform feedback '+error)
      return Array.from(data)
    })
  })
}

const degrees=angle=>angle*180/Math.PI
const round=x=>+x.toFixed(5)
const angle=(a,b)=>degrees(a.angleTo(b))
export async function tileNormals(page,read,tiles){
  const {lightVertex,depthVertex}=await read('render/light')
  const {Tex}=await read('render/palette')
  const cases=[]
  for(const [name,list] of tiles){
    for(const item of list){
      // One of each end on each side of the wall. The vertex is the fan
      // centre on the rolls and the first lip vertex on the curved pan.
      const {id,g,mat}=item
      const side=Math.sign(item.z.x)
      if(cases.some(c=>c.name===name&&c.id===id&&c.side===side))continue
      const n=new Vector3().fromBufferAttribute(g.attributes.normal,0).toArray()
      const tex=g.attributes.ink.array[3]
      const matrix=mat.clone().setPosition(0,0,0).toArray()
      cases.push({name,id,side,n,tex,matrix})
    }
  }
  assert.equal(cases.length,6)
  const ring=cases.find(c=>c.tex===Tex.RollEnd)
  assert.ok(ring&&cases.some(c=>c.tex===Tex.PanEnd))
  // A reflected stamp must reverse the winding only for gl_FrontFacing,
  // never the direction in which the surface is embossed.
  const reflected=ring.matrix.slice()
  for(let i=0;i<3;i++)reflected[i]*=-1
  cases.push({...ring,name:'좌우 반전 대조',matrix:reflected})
  const [light,depth]=await page.evaluate(probe,{shaders:[lightVertex,depthVertex],cases})
  const rows=cases.map(({name,id,side,matrix,n,tex},i)=>{
    const m=new Matrix3().fromArray([0,1,2,4,5,6,8,9,10].map(j=>matrix[j]))
    const local=new Vector3(...n),handedness=Math.sign(m.determinant())
    const ref=local.clone().applyMatrix3(m.clone().invert().transpose()).normalize()
    const lengths=new Vector3(...[0,4,8].map(j=>new Vector3().fromArray(matrix,j).lengthSq()))
    const old=local.clone().divide(lengths).applyMatrix3(m).normalize()
    const actual=new Vector3().fromArray(light[i],4).multiplyScalar(handedness)
    const p=new Vector3().fromArray(light[i]),q=new Vector3().fromArray(depth[i])
    const relief=tex===Tex.RollEnd||tex===Tex.PanEnd
    const tilt=v=>round(degrees(Math.asin(v.y)))
    const row={name,id,side,oldTilt:tilt(old),correctTilt:tilt(ref),oldError:round(angle(old,ref)),
      lightingError:round(angle(actual,ref)),offsetDifferenceMM:round(p.distanceTo(q)*1000)}
    if(relief){
      row.oldShadowError=round(angle(local.clone().applyMatrix3(m),ref))
      row.shadowError=round(angle(q,ref))
      row.offsetMM=round(q.length()*1000)
    }
    return row
  })
  for(const r of rows){
    assert.ok(r.lightingError<.001,JSON.stringify(r))
    assert.ok(r.offsetDifferenceMM<.0001,JSON.stringify(r))
    if(r.shadowError!==undefined)assert.ok(r.shadowError<.001&&r.offsetMM>1,JSON.stringify(r))
    else assert.ok(r.oldTilt<0&&r.correctTilt>14&&r.oldError>14,JSON.stringify(r))
  }
  return rows
}
