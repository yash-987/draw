"use client";
import { MouseEvent, useEffect, useRef, useState } from "react";

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePosition, setMousePosition] = useState({});
  // function getCoordinates (event){
  //
  //
  //   setMousePosition({x:event.clientX,y:event.clientY}  }
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      let clicked = false;
      canvas.addEventListener("mousedown", (e) => {
        clicked = true;
        console.log(e.clientX, e.clientY);
      });
      canvas.addEventListener("mouseup", (e) => {
        clicked = false;
        console.log(e.clientX, e.clientY);
      });
      canvas.addEventListener("mousemove", (e) => {
        if (clicked) {
          console.log(e.clientX, e.clientY);
        }
      });
      ctx?.strokeRect(25, 25, 100, 100);
    }
  }, []);
  return (
    <div>
      <div>
      hi there
      </div>

      <canvas ref={canvasRef} width={500} height={500}></canvas>
    </div>
  );
}
