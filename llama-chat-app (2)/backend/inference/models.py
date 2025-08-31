from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Prediction(models.Model):
    MODALITY_CHOICES = [("FUNDUS","Fundus"),("ERG","ERG"),("OCT","OCT")]
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    file = models.FileField(upload_to="uploads/")
    modality = models.CharField(max_length=16, choices=MODALITY_CHOICES, default="FUNDUS")
    disorder = models.CharField(max_length=64, blank=True)
    subtype = models.CharField(max_length=64, blank=True)
    confidence = models.FloatField(default=0.0)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        label = self.disorder or "Unknown"
        return f"{label} ({self.modality}) - {self.confidence:.2f}"
