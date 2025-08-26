import { FormGroup } from "@angular/forms";

import { IInventoryMasterInventoryItemsSupplierCreateEditForm } from "../forms/inventory-master-inventory-items-supplier-create-edit.form";

export interface InventoryItemsPayload {
	inventory_item_supplier_items: InventoryItemSupplierPayload[];
}

export class InventoryItemSupplierPayload {
	id?: number | null;
	inventory_item_info_id: number;
	vendor_id: number | null;
	vendor_name: string | null;
	primary_vendor_status: number | null;
	purchasing_item_id: string | null;
	purchasing_item_name: string | null;
	tmptpu: string | null;
	vat_type: number;
	company_remark: number | null;
	vendor_contact_person: number | null;
	delivery_days: string | null;
	stock_keeping_unit: number | null;
	sku_to_du: number | null;
	purchase_price: number | null;
	price_unit: number | null;
	is_active: number | null;
	inventory_item_supplier_promotions: any[] | null;
	file_upload: any | null;
	principal_supplier_id: number | null;
	principal_name: string | null;
	principal_contact_person: number | null;
	manufacturer_supplier_id: number | null;
	manufacturer_name: string | null;
	manufacturer_contact_person: number | null;

	static mapFromFormModel(
		formData: FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm>["value"][]
	): InventoryItemsPayload {
		const items = formData.map(item => ({
			...(item.id !== null && { id: item!.id }),
			inventory_item_info_id: Number(item!.inventory_item_info_id),
			vendor_id: item!.vendorIds!,
			vendor_name: item!.vendorName!,
			primary_vendor_status: item!.isPrimaryVendor! ? 1 : 0,
			purchasing_item_id: item!.purchaseItemId! || null,
			purchasing_item_name: item!.purchaseItemName! || null,
			tmptpu: item!.tmtTpu! || null,
			vat_type: item.vatTypeIds!,
			company_remark: item!.companyRemarkIds!,
			vendor_contact_person: item!.contactPersonIds!,
			delivery_days: item!.deliveryDays!,
			stock_keeping_unit: item!.skuId!,
			sku_to_du: Number(item!.skuToDu!),
			purchase_price: Number(item!.purchasePrice!),
			price_unit: item!.pricePerUnit!,
			is_active: item!.isActive! ? 1 : 0,

			inventory_item_supplier_promotions:
				item.promotions && item.promotions.length > 0
					? item.promotions
							.map(promotion => {
								if (!promotion.promotionTypeId) return undefined;

								const freeItems = promotion.freeItems
									?.map(freeItem => ({
										...(freeItem.itemId !== null && { free_item_id: freeItem.itemId }),
										...(freeItem.qty !== null && { quantity: freeItem!.qty!.toString() }),
										...(freeItem.freeTypeId !== null && { free_type: freeItem.freeTypeId }),
										free_item_name: promotion.promotionTypeId ? freeItem.itemNameId : null
									}))
									.filter((item: {}) => Object.keys(item).length > 0);

								return {
									promotion_type: promotion.promotionTypeId,
									payment_methods: (promotion.paymentMethods ?? [])
										.filter(pm => pm.checked)
										.map(pm => pm!.metaData!.id),
									...(promotion.minimumValue !== null && { minimum_value: promotion!.minimumValue!.toString() }),
									...(promotion.discountRate !== null && { discount_rate: promotion.discountRate }),
									...(promotion.minimumQuantity !== null && {
										minimum_quantity: promotion!.minimumQuantity!.toString()
									}),
									...(freeItems && freeItems.length > 0 && { inventory_item_supplier_free_items: freeItems })
								};
							})
							.filter(promo => promo !== undefined)
					: [],

			file_upload: item!.fileUpload?.length ? item!.fileUpload.at(0)!.id : null,
			principal_supplier_id: item!.principalIds! || null,
			principal_name: item!.principalName! || null,
			principal_contact_person: item!.principalContactPersonId! || null,
			manufacturer_supplier_id: item!.manufacturerIds! || null,
			manufacturer_name: item!.manufacturerName! || null,
			manufacturer_contact_person: item!.manufacturerContactPersonId! || null
		}));

		return { inventory_item_supplier_items: items };
	}
}
