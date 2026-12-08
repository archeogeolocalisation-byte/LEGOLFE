# Homepage typography pilot

- Inter 600: the hero headline; Inter 700: bold place, guide and village card titles. Anton remains available from the earlier proposal but is not used by this version.
- Instrument Serif: italic hero accent, section headings and card titles, normal and italic 400.
- Inter: navigation, labels and body, normal 400; emphasis 500/600/700.

All fonts are served locally and have their SIL Open Font Licence in each directory. Visitors make no Google Fonts request. Only `/fr/design/home` and `/en/design/home` use these styles. The homepage section order and colour photographs are retained. The hero is split equally between introductory copy and a three-photo landscape slider (16:9 desktop, 16:10 mobile). Black and white are paired with pool azure (#009FC7), with a darker azure for small text on white. Agenda and Local life share a black background. The test routes are noindex and use repository content without live API calls. The production homepage and shared styles are unchanged.

The slider currently features the existing reviewed Pampelonne, Port Grimaud and Ramatuelle photos, preserving their credits and licence links. Its image, label, title and internal URL are passed as presentation data, so a guide or home can be featured later without changing the slider. It supports previous/next buttons, direct selection, keyboard navigation and touch swipes. It does not auto-advance and respects reduced-motion preferences.

The selected logo concept 02 is used in the test header and footer through page-scoped CSS. The isolated image was prepared from the user-selected concept board with image generation; the production logo remains unchanged.
