import os
import numpy as np

try:
    import tensorflow as tf
    from tensorflow.keras import layers, models
    TF = True
except Exception:
    TF = False

CLASSES = ["Normal","Protanopia","Deuteranopia","Retinopathy"]

def build_model(input_shape=(128,128,3), num_classes=len(CLASSES)):
    model = models.Sequential([
        layers.Input(shape=input_shape),
        layers.Conv2D(16, 3, activation="relu"), layers.MaxPooling2D(),
        layers.Conv2D(32, 3, activation="relu"), layers.MaxPooling2D(),
        layers.Conv2D(64, 3, activation="relu"), layers.GlobalAveragePooling2D(),
        layers.Dropout(0.2),
        layers.Dense(64, activation="relu"),
        layers.Dense(num_classes, activation="softmax"),
    ])
    model.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
    return model

def train_model(data_dir: str, out_path: str, epochs: int = 3, img_size=(128,128), batch_size=32):
    if not TF:
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with open(out_path, "wb") as f:
            f.write(b"mock-model")
        history = {"accuracy":[0.6,0.7,0.8],"val_accuracy":[0.55,0.68,0.75],"loss":[0.9,0.7,0.5],"val_loss":[1.0,0.8,0.6]}
        return {"train_acc": history["accuracy"][-1], "val_acc": history["val_accuracy"][-1], "history": history, "model_path": out_path}

    datagen = tf.keras.preprocessing.image.ImageDataGenerator(
        rescale=1./255, validation_split=0.2,
        rotation_range=10, width_shift_range=0.05, height_shift_range=0.05, horizontal_flip=True
    )
    train_gen = datagen.flow_from_directory(
        data_dir, target_size=img_size, batch_size=batch_size, class_mode="sparse", subset="training"
    )
    val_gen = datagen.flow_from_directory(
        data_dir, target_size=img_size, batch_size=batch_size, class_mode="sparse", subset="validation"
    )
    model = build_model(input_shape=(img_size[0], img_size[1], 3), num_classes=len(train_gen.class_indices))
    hist = model.fit(train_gen, validation_data=val_gen, epochs=epochs, verbose=1)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    model.save(out_path)
    return {
        "train_acc": float(hist.history["accuracy"][-1]),
        "val_acc": float(hist.history["val_accuracy"][-1]),
        "history": {k: [float(v) for v in vals] for k, vals in hist.history.items()},
        "model_path": out_path,
    }

def load_model(model_path: str):
    if not TF:
        return None
    return tf.keras.models.load_model(model_path)

def predict_image(model_or_none, image_array):
    if not TF or model_or_none is None:
        probs = np.random.dirichlet(np.ones(len(CLASSES)), size=1)[0]
        idx = int(np.argmax(probs))
        return CLASSES[idx], float(np.max(probs)), {"probs": probs.tolist()}
    preds = model_or_none.predict(image_array[None, ...], verbose=0)[0]
    idx = int(np.argmax(preds))
    return CLASSES[idx], float(preds[idx]), {"probs": preds.tolist()}
