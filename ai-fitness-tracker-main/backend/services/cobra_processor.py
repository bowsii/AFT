import cv2
import numpy as np
import mediapipe as mp
import time

def calculate_angle(a, b, c):
    a, b, c = np.array(a), np.array(b), np.array(c)
    radians = np.arctan2(c[1]-b[1], c[0]-b[0]) - np.arctan2(a[1]-b[1], a[0]-b[0])
    angle = abs(radians * 180 / np.pi)
    return 360 - angle if angle > 180 else angle

class CobraProcessor:
    def __init__(self):
        self.mp_pose = mp.solutions.pose
        self.mp_draw = mp.solutions.drawing_utils
        self.pose = self.mp_pose.Pose()
        
        self.total = 0
        self.correct = 0
        self.incorrect = 0
        self.LOWER = 130
        self.UPPER = 135
        self.DOWN_LIMIT = 160
        self.state = "DOWN"
        self.hold_start = None
        self.min_hold_angle = 999

    def process_frame(self, frame):
        frame = cv2.resize(frame, (1280, 720))
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        res = self.pose.process(rgb)
        
        angle = None

        if res.pose_landmarks:
            lm = res.pose_landmarks.landmark
            shoulder = [lm[12].x, lm[12].y]
            hip      = [lm[24].x, lm[24].y]
            knee     = [lm[26].x, lm[26].y]

            angle = calculate_angle(shoulder, hip, knee)
            self.mp_draw.draw_landmarks(frame, res.pose_landmarks, self.mp_pose.POSE_CONNECTIONS)

            if self.state == "DOWN":
                if angle < self.DOWN_LIMIT:
                    self.state = "UP"
                    self.hold_start = time.time()
                    self.min_hold_angle = angle

            elif self.state == "UP":
                self.min_hold_angle = min(self.min_hold_angle, angle)
                
                if angle > self.DOWN_LIMIT:
                    hold_time = time.time() - self.hold_start
                    if hold_time >= 1:
                        self.total += 1
                        if self.LOWER <= self.min_hold_angle <= self.UPPER:
                            self.correct += 1
                        else:
                            self.incorrect += 1
                    self.state = "DOWN"

        acc = (self.correct/self.total*100) if self.total else 0
        a = int(angle) if angle else 0

        cv2.putText(frame, f"Reps: {self.total}", (20,40), cv2.FONT_HERSHEY_SIMPLEX,1,(0,255,0),2)
        cv2.putText(frame, f"Correct: {self.correct}", (20,80), cv2.FONT_HERSHEY_SIMPLEX,1,(0,255,0),2)
        cv2.putText(frame, f"Incorrect: {self.incorrect}", (20,120), cv2.FONT_HERSHEY_SIMPLEX,1,(0,0,255),2)
        cv2.putText(frame, f"Acc: {acc:.1f}%", (20,160), cv2.FONT_HERSHEY_SIMPLEX,1,(255,255,0),2)
        cv2.putText(frame, f"Angle: {a}", (1100,40), cv2.FONT_HERSHEY_SIMPLEX,1,(255,255,255),2)

        metrics = {
            "total": self.total,
            "correct": self.correct,
            "incorrect": self.incorrect,
            "accuracy": acc,
            "angle": a
        }
        
        return frame, metrics

    def cleanup(self):
        self.pose.close()
