// Public web version of the CV, served at huuse.dev/cv.pdf.
// Differs from the full CV: no phone number, no postcode, no reference contact details.
// Build: typst compile cv/cv-web.typ public/cv.pdf
#import "@preview/pro-academic-cv:0.1.0": *

#show: resume.with(
  author-info: (
    name: "Jakob Huuse",
    primary-info: [
      #link("mailto:jakob@huuse.dev")[jakob\@huuse.dev]
    ],
    secondary-info: [
      #link("https://huuse.dev")[Homepage] |
      #link("https://github.com/jakobhuuse")[GitHub] |
      #link("https://www.linkedin.com/in/jakob-huuse-3b3026243/")[LinkedIn]
    ],
    tertiary-info: "Trondheim, Norway",
  ),
  author-position: center
)

== Experience
#r2c2-entry-list(
  (
    entry-header-args:(
      top-left: [#link("https://www.sintef.no/sintef-industri/")[SINTEF Industry]],
      top-right: [June 2026 - July 2026],
      bottom-left: [Summer student in bioinformatics],
      bottom-right: [Trondheim, Norway],
    ),
    list-items: (
      [Developed a pipeline for high volume cell-analysis that utilizes deep learning for efficiency and precision],
      [Implemented with the Nextflow framework, DeepProfiler, and other industry standard tools],
      [Achieved both higher efficiency and precision compared to earlier workflow],
    )
  ),
  (
    entry-header-args:(
      top-left: [#link("https://www.sintef.no/sintef-industri/")[SINTEF Industry]],
      top-right: [January 2026 - May 2026],
      bottom-left: [Bachelor's thesis: Automated Corrosion Detection (ACDC)],
      bottom-right: [Trondheim, Norway],
    ),
    list-items: (
      [Developed a semantic segmentation pipeline for automated corrosion detection using SAM 3 and YOLO26m-seg],
      [Built annotation and evaluation workflow with Label Studio, assessing model performance with mIoU, mAP\@50, Dice, and recall on a held-out test set],
      [Conducted thesis work in collaboration with SINTEF Industry],
    )
  ),
)

== Education
#r2c2-entry-list(
  (
    entry-header-args: (
      top-left: [NTNU (Ongoing)],
      top-right: [August 2026 - ],
      bottom-left: [Master's in computer science],
      bottom-right: [Trondheim, Norway],
    ),
    list-items: (
    ),
  ),

  (
    entry-header-args: (
      top-left: [NTNU],
      top-right: [August 2023 - May 2026],
      bottom-left: [Bachelor's in computer science],
      bottom-right: [Trondheim, Norway],
    ),
  ),

  (
    entry-header-args: (
      top-left: [Akademiet Drammen],
      top-right: [July 2022],
      bottom-left: [Secondary Education],
      bottom-right: [Drammen, Norway],
    ),
  ),
)

== Skills
#multi-line-list(
  single-line-entry("Programming Languages:", [Python, Java, Rust, C++], []),
  single-line-entry("Web Technologies:", [Astro, React, Vue], []),
  single-line-entry("Data Science & Machine Learning:", [PyTorch, TensorFlow, Pandas, NumPy, scikit-learn], []),
)

== Additional Information
#multi-line-text(
  single-line-entry([Languages:], [Norwegian (Fluent), English (Fluent)], []),
  single-line-entry([Interests:], [Machine learning, computer graphics, computer vision, automation], [])
)

== References
Available on request.
