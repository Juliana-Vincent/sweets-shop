import type { Schema, Struct } from '@strapi/strapi';

export interface LayoutFooterColumn extends Struct.ComponentSchema {
  collectionName: 'components_layout_footer_columns';
  info: {
    displayName: 'FooterColumn';
  };
  attributes: {
    links: Schema.Attribute.Component<'shared.link', true>;
    title: Schema.Attribute.String;
  };
}

export interface OrderOrderItem extends Struct.ComponentSchema {
  collectionName: 'components_order_order_items';
  info: {
    displayName: 'OrderItem';
  };
  attributes: {
    lineTotal: Schema.Attribute.Decimal;
    productDocumentId: Schema.Attribute.String;
    productName: Schema.Attribute.String;
    quantity: Schema.Attribute.Integer;
    unitPrice: Schema.Attribute.Decimal;
    variantLabel: Schema.Attribute.String;
  };
}

export interface SectionsCategoryGrid extends Struct.ComponentSchema {
  collectionName: 'components_sections_category_grids';
  info: {
    displayName: 'CategoryGrid';
  };
  attributes: {
    categories: Schema.Attribute.Relation<
      'oneToMany',
      'api::category.category'
    >;
    title: Schema.Attribute.String;
  };
}

export interface SectionsGiftBanner extends Struct.ComponentSchema {
  collectionName: 'components_sections_gift_banners';
  info: {
    displayName: 'GiftBanner';
  };
  attributes: {
    button: Schema.Attribute.Component<'shared.link', false>;
    images: Schema.Attribute.Media<'images', true>;
    noteLink: Schema.Attribute.Component<'shared.link', false>;
    noteText: Schema.Attribute.Text;
    noteTitle: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface SectionsHero extends Struct.ComponentSchema {
  collectionName: 'components_sections_heroes';
  info: {
    displayName: 'Hero';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    flavors: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
    image: Schema.Attribute.Media<'images'>;
    primaryButton: Schema.Attribute.Component<'shared.link', false>;
    secondaryButton: Schema.Attribute.Component<'shared.link', false>;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsProductRow extends Struct.ComponentSchema {
  collectionName: 'components_sections_product_rows';
  info: {
    displayName: 'ProductRow';
  };
  attributes: {
    link: Schema.Attribute.Component<'shared.link', false>;
    products: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface SectionsSteps extends Struct.ComponentSchema {
  collectionName: 'components_sections_steps';
  info: {
    displayName: 'Steps';
  };
  attributes: {
    steps: Schema.Attribute.Component<'shared.step', true>;
    title: Schema.Attribute.String;
  };
}

export interface SharedLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_links';
  info: {
    displayName: 'Link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    openInNewTab: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedStep extends Struct.ComponentSchema {
  collectionName: 'components_shared_steps';
  info: {
    displayName: 'Step';
  };
  attributes: {
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface ShopClosedDate extends Struct.ComponentSchema {
  collectionName: 'components_shop_closed_dates';
  info: {
    displayName: 'ClosedDate';
  };
  attributes: {
    date: Schema.Attribute.Date & Schema.Attribute.Required;
  };
}

export interface ShopPickupSlot extends Struct.ComponentSchema {
  collectionName: 'components_shop_pickup_slots';
  info: {
    displayName: 'PickupSlot';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ShopVariantGroup extends Struct.ComponentSchema {
  collectionName: 'components_shop_variant_groups';
  info: {
    displayName: 'VariantGroup';
  };
  attributes: {
    name: Schema.Attribute.String & Schema.Attribute.Required;
    options: Schema.Attribute.Component<'shop.variant-option', true>;
  };
}

export interface ShopVariantOption extends Struct.ComponentSchema {
  collectionName: 'components_shop_variant_options';
  info: {
    displayName: 'VariantOption';
  };
  attributes: {
    available: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    image: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    priceOverride: Schema.Attribute.Decimal;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'layout.footer-column': LayoutFooterColumn;
      'order.order-item': OrderOrderItem;
      'sections.category-grid': SectionsCategoryGrid;
      'sections.gift-banner': SectionsGiftBanner;
      'sections.hero': SectionsHero;
      'sections.product-row': SectionsProductRow;
      'sections.steps': SectionsSteps;
      'shared.link': SharedLink;
      'shared.step': SharedStep;
      'shop.closed-date': ShopClosedDate;
      'shop.pickup-slot': ShopPickupSlot;
      'shop.variant-group': ShopVariantGroup;
      'shop.variant-option': ShopVariantOption;
    }
  }
}
