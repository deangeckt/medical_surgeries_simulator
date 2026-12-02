# Surgery Simulations

Interactive 3D explanations of surgical procedures, for people without medical training.
**[Try it online](https://deangeckt.github.io/medical_surgeries_simulator/)**



> **Educational illustration, not medical advice.** The anatomy is a generic adult body, each condition and repair is drawn from published descriptions, and none of it has been **reviewed by a clinician**. See [`docs/medical-accuracy.md`](docs/medical-accuracy.md).


https://github.com/user-attachments/assets/3e39b087-62b6-4574-8de0-6a0d55547499


## Run it

Requires Node 22.13 or newer.

```
npm install
npm run dev        # http://127.0.0.1:5199
npm test
npm run build      # static site in dist/
```

The built 3D model is committed, so nothing needs downloading to run the site.

## More

- [`docs/spec.md`](docs/spec.md): how it is built, controls, rebuilding the 3D model, adding a procedure
- [`docs/medical-accuracy.md`](docs/medical-accuracy.md): what is checked and what is assumed

## Credits

3D anatomy: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International. Details and modifications in [`public/ATTRIBUTION.md`](public/ATTRIBUTION.md). Visual style after [Human Atlas](https://github.com/ashemag/human-atlas).
