FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY . .

# Expose the FastAPI port
EXPOSE 8000

# Placeholder command: in reality, this would run uvicorn for the FastAPI server
CMD ["echo", "FastAPI LangGraph Agent running on port 8000"]
