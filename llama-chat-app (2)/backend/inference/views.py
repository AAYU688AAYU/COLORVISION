import os
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions, parsers
from .models import Prediction
from .serializers import PredictionSerializer
from .utils import load_image_to_array
from .ml.colorblindness_cnn import train_model, load_model, predict_image

MODEL_CACHE = None

def _model_path():
    return os.path.join(settings.MODEL_DIR, settings.MODEL_FILENAME)

class PredictView(APIView):
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        f = request.FILES.get("file")
        modality = request.data.get("modality", "FUNDUS")
        notes = request.data.get("notes", "")
        if not f:
            return Response({"error": "No file uploaded"}, status=400)

        pred = Prediction.objects.create(
            user=request.user if request.user.is_authenticated else None,
            file=f, modality=modality, disorder="", subtype="", confidence=0.0, notes=notes
        )

        global MODEL_CACHE
        path = _model_path()
        if MODEL_CACHE is None and os.path.exists(path):
            try:
                MODEL_CACHE = load_model(path)
            except Exception:
                MODEL_CACHE = None

        try:
            img_arr = load_image_to_array(pred.file.path, target_size=(128,128))
            disorder, confidence, extra = predict_image(MODEL_CACHE, img_arr)
            subtype = "Protanopia" if "Protanopia" in disorder else ("Deuteranopia" if "Deuteranopia" in disorder else ("Retinopathy" if "Retinopathy" in disorder else ""))
            pred.disorder, pred.subtype, pred.confidence = disorder, subtype, confidence
            pred.save()
            return Response({
                "id": pred.id,
                "disorder": pred.disorder,
                "subtype": pred.subtype,
                "confidence": pred.confidence,
                "notes": pred.notes,
                "file": pred.file.url,
                "modality": pred.modality,
            })
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class TrainView(APIView):
    # For simplicity, leave open; wire auth later
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        data_dir = request.data.get("data_dir") or settings.DATASETS_DIR
        epochs = int(request.data.get("epochs", 3))
        path = _model_path()
        try:
            result = train_model(data_dir=data_dir, out_path=path, epochs=epochs)
            global MODEL_CACHE
            MODEL_CACHE = None  # reset cache to reload next time
            return Response({
                "train_accuracy": result["train_acc"],
                "val_accuracy": result["val_acc"],
                "model_path": path,
                "history": result["history"],
            })
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class HistoryView(APIView):
    # Returns history for current user; open in demo mode if anonymous
    permission_classes = [permissions.AllowAny]

    def get(self, request, *args, **kwargs):
        qs = Prediction.objects.all()
        if request.user and request.user.is_authenticated:
            qs = qs.filter(user=request.user)
        return Response(PredictionSerializer(qs.order_by("-created_at")[:50], many=True).data)
