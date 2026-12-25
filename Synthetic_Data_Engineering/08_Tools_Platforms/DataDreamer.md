# DataDreamer (Luxonis) — Synthetic Image & CV Dataset Generation

> **Version**: 0.1  
> **Status**: Active  
> **Updated**: 2026-12-25  
> **Source**: [luxonis/datadreamer](https://github.com/luxonis/datadreamer)  
> **Package**: `datadreamer` (PyPI) · CLI command `datadreamer`  
> **Best for**: Generating annotated synthetic image datasets from scratch with generative AI and foundation computer-vision models

---

## 🎯 What It Is

DataDreamer is a Luxonis tool for **creating annotated synthetic datasets from scratch** using generative AI and foundation vision models. It covers two workflows:

1. **Generate** — synthesize images with specific objects/scenes using state-of-the-art generative models.
2. **Annotate** — label those images (objects, attributes, etc.) so they're ready to train CV models.

It's aimed at teams that need task-specific vision training data without collecting real photos — e.g., rare-object detection, defect inspection, or privacy-sensitive imagery where real photos can't be used.

> ⚠️ **Namesake disambiguation**: There is a separate, unrelated open-source library [`datadreamer-dev/datadreamer`](https://github.com/datadreamer-dev/datadreamer) for LLM-based synthetic text data and model alignment. This note covers **luxonis/datadreamer**, the computer-vision/image tool linked in the sources.

---

## 📦 Installation

```bash
uv add datadreamer
# or
pip install datadreamer
```

A CLI is installed as the `datadreamer` command. Luxonis hardware/depthai integration is optional — DataDreamer can run as a standalone Python library.

---

## 🚀 Quick Start

```python
from datadreamer import DataDreamer

dd = DataDreamer()

# Generate synthetic images for a custom object class
dataset = dd.generate(
    prompt="a close-up photo of a cracked industrial pipe segment",
    num_images=500,
    output_dir="./synthetic/pipe_defects",
)

# Annotate / export in a standard format (COCO / YOLO / Pascal VOC, depending on version)
dataset.export(format="coco", path="./synthetic/pipe_defects/annotations.json")
```

Typical CLI usage (exact flags vary by release — check `datadreamer --help`):

```bash
datadreamer generate \
    --prompt "a warehouse pallet with misaligned boxes" \
    --num-images 1000 \
    --output ./synthetic/warehouse

datadreamer annotate \
    --images ./synthetic/warehouse \
    --format coco \
    --output ./synthetic/warehouse/annotations.json
```

---

## ⚙️ Common Patterns

```python
# Pipeline: generate → filter → annotate → train-ready export
from datadreamer import DataDreamer, Filter

dd = DataDreamer()

images = dd.generate(
    prompt="traffic sign in rainy weather, night",
    num_images=2000,
)

# Keep only images passing a quality/safety filter
clean = images.filter(lambda img: dd.quality_score(img) > 0.8)

annotated = dd.annotate(
    clean,
    classes=["stop_sign", "yield_sign", "speed_limit"],
    format="yolo",
)

annotated.save("./synthetic/traffic_signs/yolo")
```

---

## 🔍 Evaluation Checklist

- [ ] **Visual fidelity**: Do generated images look realistic and in-domain?
- [ ] **Annotation quality**: Are bounding boxes/labels accurate? Run a manual audit sample.
- [ ] **Downstream utility**: Train a CV model on synthetic-only → test on real images.
- [ ] **Class balance**: Are rare classes adequately represented?
- [ ] **Privacy**: Confirm no real people/places are inadvertently reproduced (generative models can memorize).
- [ ] **License**: Check model/output terms for commercial use of generated imagery.

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Generative AI + foundation vision models; image synthesis + annotation |
| **Strengths** | End-to-end dataset creation (generate + annotate), CV-focused, CLI + Python API |
| **Weaknesses** | Vision-only (not tabular/text); quality depends on underlying foundation models |
| **Best For** | Computer-vision training data where real imagery is scarce, expensive, or privacy-sensitive |
| **Our Position** | Complementary to our tabular/geospatial stack; useful for visual inspection use cases in public safety (e.g., incident-scene imagery) |

This is **not** our tabular relational generator — that's SDV (`SDV.md`). For LLM/text synthetic data, see the separate `datadreamer-dev/datadreamer` project.

---

## 🔗 Links

- GitHub: https://github.com/luxonis/datadreamer
- Luxonis docs: https://docs.luxonis.com/software-v3/ai-inference/model-source/training/datadreamer
- PyPI: https://pypi.org/project/datadreamer/
- Blog: https://discuss.luxonis.com/blog/3272-datadreamer-creating-custom-datasets-made-easy
- Namesake (LLM, unrelated): https://github.com/datadreamer-dev/datadreamer

---

*See also: `10_Resources/Index.md` for the awesome-synthetic-data list and related tool links.*
