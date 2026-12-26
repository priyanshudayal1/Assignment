FROM python:3.12-slim
WORKDIR /app
ENV FASTEMBED_CACHE_PATH=/models/fastembed HF_HOME=/models/hf
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
# Download both local models while building, so the first upload and recording are not slow.
RUN python -c "from fastembed import TextEmbedding; TextEmbedding('BAAI/bge-small-en-v1.5'); from faster_whisper import WhisperModel; WhisperModel('base.en', compute_type='int8')"
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
