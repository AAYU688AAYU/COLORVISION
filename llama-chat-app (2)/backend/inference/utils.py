from PIL import Image
import numpy as np

def load_image_to_array(path, target_size=(128,128)):
    img = Image.open(path).convert("RGB").resize(target_size)
    arr = np.asarray(img, dtype="float32")/255.0
    return arr
