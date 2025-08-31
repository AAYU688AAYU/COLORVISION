from django.urls import path
from .views import PredictView, TrainView, HistoryView

urlpatterns = [
    path("predict/", PredictView.as_view(), name="predict"),
    path("train/", TrainView.as_view(), name="train"),
    path("history/", HistoryView.as_view(), name="history"),
]
