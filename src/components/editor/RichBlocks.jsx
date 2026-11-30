import {useRef,useState} from 'react'
export const newBlock=(type='paragraph')=>({id:crypto.randomUUID(),type,text:'',color:'#ffffff',size:16,bold:false,italic:false,underline:false})
export function RichBlocks({blocks=[]}) {
  let number=0
  return <div className="rich-blocks">{blocks.map(b=>{
    const style={color:b.color,fontSize:`${b.size}px`,fontWeight:b.bold?'bold':undefined,fontStyle:b.italic?'italic':undefined,textDecoration:b.underline?'underline':undefined,whiteSpace:'pre-wrap',overflowWrap:'anywhere'}
    if(b.type==='image') return <figure key={b.id}><img src={b.src} alt={b.text || 'Imagen del hallazgo'}/>{b.text&&<figcaption>{b.text}</figcaption>}</figure>
    if(b.type==='number') number++;else number=0
    const Tag=b.type==='h2'?'h2':b.type==='h3'?'h3':'p'
    return <Tag key={b.id} style={style}>{b.type==='bullet'?'• ':b.type==='number'?`${number}. `:''}{b.text}</Tag>
  })}</div>
}
export function BlockEditor({blocks,onChange}) {
  const file=useRef(null),[error,setError]=useState('')
  const update=(id,change)=>onChange(blocks.map(b=>b.id===id?{...b,...change}:b))
  const move=(i,delta)=>{const next=[...blocks];[next[i],next[i+delta]]=[next[i+delta],next[i]];onChange(next)}
  const upload=async e=>{
    setError('');const f=e.target.files?.[0];e.target.value='';if(!f)return
    if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>650000){setError('Elige PNG, JPG o WebP de hasta 650 KB.');return}
    const src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})
    onChange([...blocks,{...newBlock('image'),src}])
  }
  return <div className="block-editor"><p className="editor-help">Cada bloque puede ser un hallazgo, título, párrafo o elemento de lista. Su formato se aplica al bloque completo.</p>{blocks.map((b,i)=><section className="edit-block" key={b.id}><div className="format-toolbar"><label>Formato<select aria-label={`Formato del bloque ${i+1}`} value={b.type} disabled={b.type==='image'} onChange={e=>update(b.id,{type:e.target.value})}>{[['paragraph','Párrafo'],['h2','Título'],['h3','Subtítulo'],['bullet','Viñeta'],['number','Numeración'],['image','Imagen']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>{b.type!=='image'&&<><label>Color<input aria-label={`Color del bloque ${i+1}`} type="color" value={b.color} onChange={e=>update(b.id,{color:e.target.value})}/></label><label>Tamaño<select value={b.size} onChange={e=>update(b.id,{size:Number(e.target.value)})}>{[14,16,18,20,24,28,32].map(n=><option key={n} value={n}>{n} px</option>)}</select></label>{[['bold','Negrita'],['italic','Cursiva'],['underline','Subrayado']].map(([k,l])=><button type="button" key={k} aria-pressed={b[k]} onClick={()=>update(b.id,{[k]:!b[k]})}>{l}</button>)}</>}<button type="button" aria-label="Subir bloque" disabled={!i} onClick={()=>move(i,-1)}>Subir</button><button type="button" aria-label="Bajar bloque" disabled={i===blocks.length-1} onClick={()=>move(i,1)}>Bajar</button><button type="button" onClick={()=>onChange(blocks.filter(x=>x.id!==b.id))}>Eliminar</button></div>{b.type==='image'&&<img className="editor-image" src={b.src} alt="Vista previa"/>}<label className="sr-only" htmlFor={b.id}>{b.type==='image'?'Descripción de imagen':`Texto del bloque ${i+1}`}</label><textarea id={b.id} rows={b.type==='image'?2:4} placeholder={b.type==='image'?'Descripción de imagen (opcional)':'Escribe el hallazgo…'} value={b.text} onChange={e=>update(b.id,{text:e.target.value})}/></section>)}<div className="editor-actions"><button type="button" disabled={blocks.length>=50} onClick={()=>onChange([...blocks,newBlock()])}>Agregar hallazgo / texto</button><button type="button" disabled={blocks.length>=50} onClick={()=>file.current.click()}>Agregar imagen</button><input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload}/></div>{error&&<p role="alert">{error}</p>}<details><summary>Vista previa</summary><RichBlocks blocks={blocks}/></details></div>
}
