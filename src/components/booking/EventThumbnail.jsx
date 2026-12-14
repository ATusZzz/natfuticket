import Icon from '../common/Icon.jsx';

export default function EventThumbnail({ url }) {
  return (
    <div className="account-event-thumbnail">
      <Icon aria-hidden="true">confirmation_number</Icon>
      {url && <img src={url} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />}
    </div>
  );
}
