import { motion, useMotionValue, useSpring, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

export function Press({ as:Comp='button', className='', children, style, ...props }: any) {
  const M = (motion as any)[Comp] || motion.button
  return <M whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }} className={className} style={style} {...props}>{children}</M>
}

export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const mv = useMotionValue(0)
  useEffect(() => { const controls = animate(mv, value, { duration: 0.8, ease: 'easeOut', onUpdate: v => { if (ref.current) ref.current.textContent = String(Math.round(v)) } }); return () => controls.stop() }, [value, mv])
  return <span ref={ref}>{Math.round(value)}</span>
}

export function Magnetic({ children, strength=10, className='', style }: { children: React.ReactNode; strength?: number; className?: string; style?: any }) {
  const x = useMotionValue(0); const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 250, damping: 18 }); const sy = useSpring(y, { stiffness: 250, damping: 18 })
  return (
    <motion.div className={className} style={{ display:'inline-block', x:sx, y:sy, ...style }}
      onMouseMove={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); x.set((e.clientX - (r.left + r.width/2))/strength); y.set((e.clientY - (r.top + r.height/2))/strength) }}
      onMouseLeave={() => { x.set(0); y.set(0) }}>
      {children}
    </motion.div>
  )
}

export function Spotlight({ children, className='', style }: { children: React.ReactNode; className?: string; style?: any }) {
  const [pos, setPos] = useState({x:0,y:0, on:false})
  return (
    <div className={className} style={{ position:'relative', overflow:'hidden', ...style }}
      onMouseMove={(e)=>{ const r=e.currentTarget.getBoundingClientRect(); setPos({x:e.clientX-r.left,y:e.clientY-r.top,on:true}) }}
      onMouseLeave={()=>setPos(p=>({...p,on:false}))}>
      <div style={{pointerEvents:'none', position:'absolute', inset:0, background: pos.on ? `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, rgba(0,122,255,0.08), transparent 70%)` : 'transparent'}} />
      {children}
    </div>
  )
}

export function ExpandBtn({ icon, label, onClick, className='btn secondary', type='button' }: { icon: React.ReactNode; label: string; onClick?: ()=>void; className?: string; type?: 'button'|'submit' }) {
  const [hover, setHover] = useState(false)
  return (
    <motion.button type={type} className={className} onClick={onClick} onHoverStart={()=>setHover(true)} onHoverEnd={()=>setHover(false)} onFocus={()=>setHover(true)} onBlur={()=>setHover(false)}
      whileTap={{scale:0.96}} transition={{type:'spring', stiffness:500, damping:28}} style={{padding:'4px 10px', overflow:'hidden'}}>
      <span style={{display:'inline-flex', alignItems:'center', gap:8}}>
        {icon}
        <motion.span initial={false} animate={{width: hover ? 'auto' : 0, opacity: hover ? 1 : 0}} style={{display:'inline-block', whiteSpace:'nowrap', overflow:'hidden'}}>
          {label}
        </motion.span>
      </span>
    </motion.button>
  )
}

export const slide = {
  enter: (dir: number) => ({ x: dir > 0 ? 50 : -50, opacity: 0, position: 'relative' as const }),
  center: { x: 0, opacity: 1, position: 'relative' as const },
  exit: (dir: number) => ({ x: dir > 0 ? -50 : 50, opacity: 0, position: 'relative' as const }),
}
