# Data sources

The atlas seed is editorial, but Bible-book abbreviations follow published
Catholic reference lists rather than invented short forms. This file records
the exact lists the `books` dataset draws on.

## English abbreviations

- United States Conference of Catholic Bishops, *Style Guide*, 2nd ed.,
  chapter 3, "Capitalization and Abbreviation", table "The following citation
  abbreviations are frequently used in biblical citations":
  https://assets.noviams.com/novi-file-uploads/acp/Style_Guide/USCCB_Style_Guide_2nd_Edition_reduced_size.pdf
- *Abbreviations for the Books in the Catholic Bible* (Catholic Bible reading
  aid; used to cross-check the same forms and for Revelation):
  https://www.acatholic.org/wp-content/uploads/Abbreviations-of-the-Books-of-Catholic-Bible.pdf

The USCCB guide lists `Rev` for Revelation, while the NABRE convention and the
Catholic Bible sheet use `Rv`. This pipeline follows the NABRE form (`Rv`)
because the badges cite NABRE-style references; every other English
abbreviation is the USCCB guide form.

## Vietnamese abbreviations

- Augustinô, "Bảng chỉ dẫn ký hiệu viết tắt trong Kinh Thánh":
  https://augustino.net/bang-ky-hieu-viet-tat-trong-kinh-thanh
- Nhà Sách Công Giáo Việt Nam, "Giải thích những ký hiệu viết tắt trong Kinh Thánh":
  https://sachconggiao.vn/bai-viet/giai-thich-nhung-ky-hieu-viet-tat-trong-kinh-thanh

Both lists agree on the standard Vietnamese Catholic forms used here,
including `St`, `1 V`, `Tv`, `Cn`, `Mt`, `Ga`, `Cv`, `1 Cr`, `1 Tx`, `Hr`,
`Gc`, `1 Pr`, and `Kh`. Some other Vietnamese style sheets abbreviate Hebrews
as `Dt` (Do-thái), e.g. https://giaoly.org/glcgvn/Ch%E1%BB%AF%20vi%E1%BA%BFt%20t%E1%BA%AFt.htm;
this dataset follows the two sources above and uses `Hr`.

## Invariants

- Every book has a non-empty `abbreviation` for both `vi` and `en`.
- Abbreviations are at most 12 characters.
- Abbreviations are unique within each locale, so a badge such as `1 V 6:1-2`
  unambiguously names one book.
