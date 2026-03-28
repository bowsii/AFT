from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import cv2
import numpy as np
import base64
import logging

from services.cobra_processor import CobraProcessor

logger = logging.getLogger(__name__)
router = APIRouter()

processors = {
    "cobra": CobraProcessor
}

@router.websocket("/{exercise_name}")
async def exercise_ws(websocket: WebSocket, exercise_name: str):
    await websocket.accept()
    if exercise_name not in processors:
        await websocket.send_json({"error": "Exercise not supported"})
        await websocket.close(code=1008)
        return
        
    processor = processors[exercise_name]()
    try:
        while True:
            data = await websocket.receive_text()
            if data.startswith("data:image"):
                data = data.split(",")[1]
            try:
                img_bytes = base64.b64decode(data)
                np_arr = np.frombuffer(img_bytes, np.uint8)
                frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
                
                if frame is not None:
                    annotated_frame, metrics = processor.process_frame(frame)
                    
                    _, buffer = cv2.imencode('.jpg', annotated_frame)
                    encoded_img = base64.b64encode(buffer).decode('utf-8')
                    
                    await websocket.send_json({
                        "image": encoded_img,
                        "metrics": metrics
                    })
            except Exception as e:
                logger.error(f"Error processing frame: {e}")
                
    except WebSocketDisconnect:
        processor.cleanup()
