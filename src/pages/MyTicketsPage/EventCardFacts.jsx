import Icon from '../../components/common/Icon.jsx';
import { formatShowTime } from '../../utils/eventDetails.js';

export default function EventCardFacts({ startsAt, venue }) {
  return (
    <div className="account-event-facts">
      <p><Icon aria-hidden="true">calendar_month</Icon>{formatShowTime(startsAt)}</p>
      {venue && <p><Icon aria-hidden="true">location_on</Icon>{venue}</p>}
    </div>
  );
}
