
function ItemDetails({ item, onClose, onContact, username }) {
  if (!item) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal item-details-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>

        {item.image ? (
          <img className="details-image" src={item.image} alt={item.title} />
        ) : (
          <div className="details-image details-no-image">
            Фото не добавлено
          </div>
        )}

        <span className="item-category">{item.category}</span>
        <h2>{item.title}</h2>
        <p className="details-description">{item.description}</p>

        <div className="details-meta">
          <span>⌖ {item.city}</span>
          <span>{item.condition}</span>
        </div>

        <div className="details-free">♡ Передаётся бесплатно</div>

        {username && item.owner !== username && (
          <button className="submit-item" onClick={onContact}>
            Связаться с владельцем →
          </button>
        )}
      </div>
    </div>
  );
}

export default ItemDetails;
