// Grå rader och kort medan bokningarna laddar

// En grå rad i tabellen
export const AdminBookingSkeletonRow = () => {
  return (
    <tr aria-hidden="true">
      <td>
        <span className="admin-table__room">
          <span className="skeleton admin-table__image" />
          <span className="skeleton admin-skeleton admin-skeleton--room" />
        </span>
      </td>
      <td>
        <span className="skeleton admin-skeleton admin-skeleton--user" />
      </td>
      <td>
        <span className="skeleton admin-skeleton admin-skeleton--time" />
      </td>
      <td className="admin-table__action">
        <span className="skeleton skeleton-button admin-skeleton--button" />
      </td>
    </tr>
  )
}

// Ett grått kort i listan på mobil
export const AdminBookingSkeletonCard = () => {
  return (
    <li className="surface-card admin-card" aria-hidden="true">
      <span className="admin-card__top">
        <span className="skeleton admin-card__image" />
        <span className="admin-card__info">
          <span className="skeleton admin-skeleton admin-skeleton--room" />
          <span className="skeleton admin-skeleton admin-skeleton--user" />
          <span className="skeleton admin-skeleton admin-skeleton--time" />
        </span>
      </span>
      <span className="skeleton skeleton-button" />
    </li>
  )
}
