import numpy as np
import tensorflow as tf

MODEL_PATH = r"models\your_model.keras"  # modeli buraya koyup adını yaz

def make_dummy_from_tensor(t):
    # t: KerasTensor, shape: (None, d1, d2, ...)
    shape = [1 if s is None else int(s) for s in t.shape]
    return np.zeros(shape, dtype=np.float32)

def main():
    print("Loading model:", MODEL_PATH)
    model = tf.keras.models.load_model(MODEL_PATH, compile=False)

    print("\n=== Model summary ===")
    model.summary()

    print("\n=== Model inputs ===")
    for i, inp in enumerate(model.inputs):
        print(f"Input {i}: name={inp.name} shape={inp.shape} dtype={inp.dtype}")

    print("\n=== Model outputs ===")
    for i, out in enumerate(model.outputs):
        print(f"Output {i}: name={out.name} shape={out.shape} dtype={out.dtype}")

    # Dummy input(lar) ile predict testi
    if isinstance(model.inputs, list) and len(model.inputs) > 1:
        dummy_inputs = [make_dummy_from_tensor(t) for t in model.inputs]
        y = model.predict(dummy_inputs, verbose=0)
    else:
        x = make_dummy_from_tensor(model.inputs[0])
        y = model.predict(x, verbose=0)

    print("\n✅ Predict OK. Output type:", type(y))
    if isinstance(y, list):
        print("Output[0] shape:", y[0].shape)
    else:
        print("Output shape:", y.shape)

if __name__ == "__main__":
    main()
