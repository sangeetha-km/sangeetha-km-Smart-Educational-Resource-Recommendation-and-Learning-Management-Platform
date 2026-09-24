import random
from datetime import datetime, timedelta
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

import models
import schemas
from database import get_db

router = APIRouter(prefix="/iot", tags=["IoT Classroom Monitoring"])

CLASSROOMS = [
    "Classroom 101 (AI Lecture Hall)",
    "Lab 204 (Big Data & Cloud Lab)",
    "IoT Systems Workshop Room"
]

def evaluate_status(temp: float, humidity: float, noise: float, co2: float) -> str:
    if temp > 28.5 or co2 > 1200 or noise > 75:
        return "Critical"
    if temp > 26.0 or temp < 18.0 or humidity > 70.0 or noise > 60 or co2 > 900:
        return "Warning"
    return "Normal"

def calculate_comfort_score(temp: float, humidity: float, noise: float, light: float, co2: float) -> int:
    # 100 is ideal classroom environment
    score = 100
    if abs(temp - 22.5) > 2.5:
        score -= int(abs(temp - 22.5) * 5)
    if humidity < 35 or humidity > 60:
        score -= 10
    if noise > 50:
        score -= int((noise - 50) * 1.2)
    if light < 350 or light > 700:
        score -= 8
    if co2 > 800:
        score -= int((co2 - 800) / 40)
    return max(30, min(100, score))

@router.get("/classrooms")
def list_classrooms():
    return CLASSROOMS

@router.get("/latest")
def get_latest_telemetry(db: Session = Depends(get_db)):
    results = []
    for room in CLASSROOMS:
        reading = (
            db.query(models.IoTSensorReading)
            .filter(models.IoTSensorReading.classroom_name == room)
            .order_by(desc(models.IoTSensorReading.timestamp))
            .first()
        )
        if not reading:
            # Generate simulated reading
            temp = round(random.uniform(21.5, 25.0), 1)
            humidity = round(random.uniform(42.0, 56.0), 1)
            light = round(random.uniform(420.0, 580.0), 1)
            noise = round(random.uniform(38.0, 58.0), 1)
            occ = random.randint(18, 42)
            co2 = round(random.uniform(420.0, 680.0), 1)
            stat = evaluate_status(temp, humidity, noise, co2)
            reading = models.IoTSensorReading(
                classroom_name=room,
                temperature=temp,
                humidity=humidity,
                light_lux=light,
                noise_db=noise,
                occupancy_count=occ,
                co2_ppm=co2,
                status=stat,
                timestamp=datetime.utcnow()
            )
            db.add(reading)
            db.commit()
            db.refresh(reading)

        comfort = calculate_comfort_score(
            reading.temperature, reading.humidity, reading.noise_db, reading.light_lux, reading.co2_ppm
        )

        results.append({
            "id": reading.id,
            "classroom_name": reading.classroom_name,
            "temperature": reading.temperature,
            "humidity": reading.humidity,
            "light_lux": reading.light_lux,
            "noise_db": reading.noise_db,
            "occupancy_count": reading.occupancy_count,
            "co2_ppm": reading.co2_ppm,
            "status": reading.status,
            "comfort_score": comfort,
            "timestamp": reading.timestamp
        })
    return results

@router.get("/history/{classroom_name}")
def get_classroom_history(classroom_name: str, limit: int = 15, db: Session = Depends(get_db)):
    readings = (
        db.query(models.IoTSensorReading)
        .filter(models.IoTSensorReading.classroom_name.ilike(f"%{classroom_name}%"))
        .order_by(desc(models.IoTSensorReading.timestamp))
        .limit(limit)
        .all()
    )
    readings.reverse()  # chronological order
    return [
        {
            "time": r.timestamp.strftime("%H:%M:%S"),
            "temperature": r.temperature,
            "humidity": r.humidity,
            "light_lux": r.light_lux,
            "noise_db": r.noise_db,
            "occupancy_count": r.occupancy_count,
            "co2_ppm": r.co2_ppm,
            "status": r.status
        }
        for r in readings
    ]

@router.post("/telemetry", status_code=status.HTTP_201_CREATED)
def ingest_iot_telemetry(data: schemas.IoTSensorCreate, db: Session = Depends(get_db)):
    """
    Public REST API endpoint designed for ESP32 / Arduino / Raspberry Pi
    sensors in physical classrooms to post environmental telemetry.
    """
    evaluated_status = evaluate_status(
        data.temperature, data.humidity, data.noise_db, data.co2_ppm or 450.0
    )
    reading = models.IoTSensorReading(
        classroom_name=data.classroom_name,
        temperature=data.temperature,
        humidity=data.humidity,
        light_lux=data.light_lux,
        noise_db=data.noise_db,
        occupancy_count=data.occupancy_count,
        co2_ppm=data.co2_ppm or 450.0,
        status=evaluated_status,
        timestamp=datetime.utcnow()
    )
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return {
        "status": "success",
        "reading_id": reading.id,
        "evaluated_status": evaluated_status,
        "message": f"Telemetry recorded from {data.classroom_name}"
    }

@router.get("/esp32-spec")
def get_esp32_connection_spec():
    return {
        "device_support": ["ESP32-WROOM-32", "Arduino Nano 33 IoT", "Raspberry Pi Pico W"],
        "sensors": {
            "temperature_humidity": "DHT22 / SHT31 (Pin GPIO 4)",
            "light_intensity": "BH1750 I2C (SDA 21, SCL 22)",
            "sound_level": "MAX4466 / KY-037 Analog (Pin GPIO 34)",
            "air_quality": "MQ-135 / SCD30 (Pin GPIO 35 / I2C)",
            "occupancy": "PIR HC-SR501 / Ultrasonic (Pin GPIO 18)"
        },
        "api_endpoint": "POST /api/iot/telemetry",
        "sample_payload": {
            "classroom_name": "Classroom 101 (AI Lecture Hall)",
            "temperature": 23.4,
            "humidity": 48.0,
            "light_lux": 510.0,
            "noise_db": 42.5,
            "occupancy_count": 32,
            "co2_ppm": 520.0
        }
    }
