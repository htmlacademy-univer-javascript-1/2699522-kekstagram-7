import { renderPictures } from './pictures.js';
import { debounce } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const filters = document.querySelector('.img-filters');
const filterForm = filters.querySelector('.img-filters__form');
const defaultButton = filters.querySelector('#filter-default');
const randomButton = filters.querySelector('#filter-random');
const discussedButton = filters.querySelector('#filter-discussed');

let photos = [];
let onThumbnailClick;

const getRandomPhotos = (pictures) => {
  const shuffledPhotos = pictures.slice().sort(() => Math.random() - 0.5);
  return shuffledPhotos.slice(0, RANDOM_PHOTOS_COUNT);
};

const getDiscussedPhotos = (pictures) =>
  pictures.slice().sort((a, b) => b.comments.length - a.comments.length);

const renderFilteredPhotos = debounce((filteredPhotos) => {
  renderPictures(filteredPhotos, onThumbnailClick);
}, 500);

const onFilterClick = (evt) => {
  const target = evt.target;

  if (!target.matches('.img-filters__button')) {
    return;
  }

  if (target === defaultButton) {
    renderFilteredPhotos(photos);
  }

  if (target === randomButton) {
    renderFilteredPhotos(getRandomPhotos(photos));
  }

  if (target === discussedButton) {
    renderFilteredPhotos(getDiscussedPhotos(photos));
  }

  filterForm.querySelector('.img-filters__button--active')
    .classList.remove('img-filters__button--active');

  target.classList.add('img-filters__button--active');
};

const initFilters = (loadedPhotos, thumbnailClickHandler) => {
  photos = loadedPhotos;
  onThumbnailClick = thumbnailClickHandler;
  filterForm.addEventListener('click', onFilterClick);
};

export { initFilters };
