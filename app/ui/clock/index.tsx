'use client';
import { useEffect, useRef } from 'react';
import Styles from './index.module.scss';

export default function Clock() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef({ hours: 0, minutes: 0, seconds: 0, milliseconds: 0 });

  useEffect(() => {
    const canvas = document.getElementById('clock_canvas') as HTMLCanvasElement;
    if (!canvas) return;
    
    canvasRef.current = canvas;
    
    // 设置canvas尺寸
    const resizeCanvas = () => {
      if (!canvas) return;
      
      const container = canvas.parentElement;
      if (!container) return;
      
      const size = Math.min(container.clientWidth, container.clientHeight);
      canvas.width = size;
      canvas.height = size;
    };
    
    // 初始调整尺寸
    resizeCanvas();
    
    // 监听窗口大小变化
    window.addEventListener('resize', resizeCanvas);
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // 绘制钟表的函数
    const drawClock = () => {
      if (!canvas || !ctx) return;
      
      // 获取当前时间
      const now = new Date();
      const hours = now.getHours() % 12;
      const minutes = now.getMinutes();
      const seconds = now.getSeconds();
      const milliseconds = now.getMilliseconds();
      
      const size = Math.min(canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = size * 0.45;
      
      // 只在时间有显著变化时才重绘
      const shouldRedraw = 
        hours !== lastTimeRef.current.hours ||
        minutes !== lastTimeRef.current.minutes ||
        seconds !== lastTimeRef.current.seconds ||
        Math.abs(milliseconds - lastTimeRef.current.milliseconds) > 50;
      
      if (shouldRedraw) {
        // 保存当前时间
        lastTimeRef.current = { hours, minutes, seconds, milliseconds };
        
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制表盘
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 绘制小时大刻度和数字
        ctx.font = `${size * 0.08}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#333';
        
        for (let i = 1; i <= 12; i++) {
          // 计算刻度角度
          const angle = (i * 30 - 90) * (Math.PI / 180); // 转换为弧度并调整起始位置
          
          // 绘制刻度线
          const tickLength = radius * 0.1;
          const tickStartX = centerX + Math.cos(angle) * (radius - tickLength);
          const tickStartY = centerY + Math.sin(angle) * (radius - tickLength);
          const tickEndX = centerX + Math.cos(angle) * radius;
          const tickEndY = centerY + Math.sin(angle) * radius;
          
          ctx.beginPath();
          ctx.moveTo(tickStartX, tickStartY);
          ctx.lineTo(tickEndX, tickEndY);
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 3;
          ctx.stroke();
          
          // 绘制数字
          const numberRadius = radius * 0.75; // 数字距离中心的距离
          const numberX = centerX + Math.cos(angle) * numberRadius;
          const numberY = centerY + Math.sin(angle) * numberRadius;
          
          ctx.fillText(i.toString(), numberX, numberY);
        }
        
        // 绘制分钟小刻度
        for (let i = 0; i < 60; i++) {
          // 跳过已有大刻度的位置
          if (i % 5 === 0) continue;
          
          const angle = (i * 6 - 90) * (Math.PI / 180); // 每分钟6度，转换为弧度并调整起始位置
          const tickLength = radius * 0.05;
          const tickStartX = centerX + Math.cos(angle) * (radius - tickLength);
          const tickStartY = centerY + Math.sin(angle) * (radius - tickLength);
          const tickEndX = centerX + Math.cos(angle) * radius;
          const tickEndY = centerY + Math.sin(angle) * radius;
          
          ctx.beginPath();
          ctx.moveTo(tickStartX, tickStartY);
          ctx.lineTo(tickEndX, tickEndY);
          ctx.strokeStyle = '#666';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        
        // 计算指针角度
        const hourAngle = (hours + minutes / 60 + seconds / 3600) * 30 - 90;
        const minuteAngle = (minutes + seconds / 60) * 6 - 90;
        const secondAngle = (seconds + milliseconds / 1000) * 6 - 90;
        
        // 绘制时针
        drawHand(centerX, centerY, hourAngle, radius * 0.5, 6, '#333');
        
        // 绘制分针
        drawHand(centerX, centerY, minuteAngle, radius * 0.7, 4, '#555');
        
        // 绘制秒针
        drawHand(centerX, centerY, secondAngle, radius * 0.85, 2, '#f00');
        
        // 绘制中心点
        ctx.beginPath();
        ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#333';
        ctx.fill();
      }
      
      // 继续下一帧动画
      animationFrameRef.current = requestAnimationFrame(drawClock);
    };
    
    // 绘制指针的函数
    const drawHand = (
      centerX: number,
      centerY: number,
      angle: number,
      length: number,
      width: number,
      color: string
    ) => {
      if (!ctx) return;
      
      const radians = angle * (Math.PI / 180);
      const endX = centerX + Math.cos(radians) * length;
      const endY = centerY + Math.sin(radians) * length;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.stroke();
    };
    
    // 启动动画
    drawClock();
    
    // 组件卸载时清除动画帧和事件监听器
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <div className={Styles.ui_clock}>
      <canvas id="clock_canvas" className={Styles.ui_clock_canvas}></canvas>
    </div>
  );
}