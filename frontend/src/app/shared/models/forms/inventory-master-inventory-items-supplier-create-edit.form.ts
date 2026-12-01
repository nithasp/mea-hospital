import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IAttachmentV2 } from "../interfaces/http/IAttachmentV2";
import {
	IfreeType,
	IInventoryItemsSupplierData,
	IPromotionCriteria
} from "../interfaces/http/IInventoryMasterInventoryItem";
import { AttachmentV2ViewModel } from "../view/attachementv2.view";

export interface IInventoryMasterInventoryItemsSupplierCreateEditForm {
	id: FormControl<number | null>;
	inventory_item_info_id: FormControl<number | null>;
	vendorIds: FormControl<number | null>;
	vendorId: FormControl<string | null>;
	vendorName: FormControl<string | null>;
	isPrimaryVendor: FormControl<boolean | null>;
	purchaseItemId: FormControl<string | null>;
	purchaseItemName: FormControl<string | null>;
	tmtTpu: FormControl<string | null>;
	vatTypeIds: FormControl<number | null>;
	vatType: FormControl<string | null>;
	companyRemarkIds: FormControl<number | null>;
	companyRemark: FormControl<string | null>;
	contactPerson: FormControl<string | null>;
	contactPersonIds: FormControl<number | null>;
	deliveryDays: FormControl<string | null>;
	skuId: FormControl<number | null>;
	skuToDu: FormControl<string | null>;
	purchasePrice: FormControl<string | null>;
	pricePerUnit: FormControl<number | null>;

	principalIds: FormControl<number | null>;
	principalSupplierId: FormControl<string | null>;
	principalName: FormControl<string | null>;
	principalContactPersonId: FormControl<number | null>;
	principalContactPersonName: FormControl<string | null>;

	manufacturerIds: FormControl<number | null>;
	manufacturerSupplierId: FormControl<string | null>;
	manufacturerName: FormControl<string | null>;
	manufacturerContactPersonId: FormControl<number | null>;
	manufacturerContactPersonName: FormControl<string | null>;

	promotions: FormArray<FormGroup<IPromotion>>;

	unitName: FormControl<string | null>;
	isActive: FormControl<number | null>;
	fileUpload: FormControl<IAttachmentV2[] | null>;
	file: FormControl<AttachmentV2ViewModel | null>;
}

export interface IPromotion {
	promotionTypeId: FormControl<number | null>;
	promotionTypeName: FormControl<string | null>;
	paymentMethods: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	minimumValue: FormControl<string | null>;
	discountRate: FormControl<string | null>;
	minimumQuantity: FormControl<string | null>;
	freeItems: FormArray<FormGroup<IFreeItem>>;
}

export interface IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null>;
	checked: FormControl<boolean | null>;
}

export interface IFreeItem {
	itemId: FormControl<number | null>;
	itemNameId: FormControl<number | null>;
	itemName: FormControl<string | null>;
	qty: FormControl<number | null>;
	freeTypeId: FormControl<number | null>;
	freeTypeName: FormControl<string | null>;
}

export class InventoryMasterInventoryItemsSupplierCreateEditForm
	implements IInventoryMasterInventoryItemsSupplierCreateEditForm
{
	id: FormControl<number | null> = new FormControl(null);
	inventory_item_info_id: FormControl<number | null> = new FormControl(null);
	vendorIds: FormControl<number | null> = new FormControl(null, Validators.required);
	vendorId: FormControl<string | null> = new FormControl(null);
	vendorName: FormControl<string | null> = new FormControl(null);
	isPrimaryVendor: FormControl<boolean | null> = new FormControl(false);
	purchaseItemId: FormControl<string | null> = new FormControl(null);
	purchaseItemName: FormControl<string | null> = new FormControl(null);
	tmtTpu: FormControl<string | null> = new FormControl(null);
	vatTypeIds: FormControl<number | null> = new FormControl(null);
	vatType: FormControl<string | null> = new FormControl(null);
	companyRemarkIds: FormControl<number | null> = new FormControl(null);
	companyRemark: FormControl<string | null> = new FormControl(null);
	contactPerson: FormControl<string | null> = new FormControl(null);
	contactPersonIds: FormControl<number | null> = new FormControl(null);
	deliveryDays: FormControl<string | null> = new FormControl(null);
	skuId: FormControl<number | null> = new FormControl(null);
	skuToDu: FormControl<string | null> = new FormControl(null);
	purchasePrice: FormControl<string | null> = new FormControl(null);
	pricePerUnit: FormControl<number | null> = new FormControl(null);

	principalIds: FormControl<number | null> = new FormControl(null);
	principalSupplierId: FormControl<string | null> = new FormControl(null);
	principalName: FormControl<string | null> = new FormControl(null);
	principalContactPersonId: FormControl<number | null> = new FormControl(null);
	principalContactPersonName: FormControl<string | null> = new FormControl(null);

	manufacturerIds: FormControl<number | null> = new FormControl(null);
	manufacturerSupplierId: FormControl<string | null> = new FormControl(null);
	manufacturerName: FormControl<string | null> = new FormControl(null);
	manufacturerContactPersonId: FormControl<number | null> = new FormControl(null);
	manufacturerContactPersonName: FormControl<string | null> = new FormControl(null);

	promotions: FormArray<FormGroup<IPromotion>> = new FormArray<FormGroup<IPromotion>>([]);

	unitName: FormControl<string | null> = new FormControl(null);

	isActive: FormControl<number | null> = new FormControl(1);
	fileUpload: FormControl<IAttachmentV2[] | null> = new FormControl([]);
	file: FormControl<AttachmentV2ViewModel | null> = new FormControl(null);

	static mapFromHttpModel(
		httpData: IInventoryItemsSupplierData,
		paymentEnumRes: Array<AutoCompleteOption<any>>
	): InventoryMasterInventoryItemsSupplierCreateEditForm {
		const formData = new InventoryMasterInventoryItemsSupplierCreateEditForm();

		formData.id.setValue(httpData.id);
		formData.inventory_item_info_id.setValue(httpData.inventory_item_details.id);
		formData.isActive.setValue(httpData.is_active);
		formData.vendorId.setValue(httpData.vendor_id?.vendor_id);
		formData.vendorIds.setValue(httpData.vendor_id?.id);
		formData.vendorName.setValue(httpData.vendor_name);
		formData.isPrimaryVendor.setValue(httpData.primary_vendor_status === 1 ? true : false);
		formData.purchaseItemId.setValue(httpData.purchasing_item_id);
		formData.purchaseItemName.setValue(httpData.purchasing_item_name);
		formData.tmtTpu.setValue(httpData.tmptpu);
		formData.vatTypeIds.setValue(httpData?.vat_type?.id);
		// formData.vatType= httpData?.vat_type?.name;
		formData.companyRemarkIds.setValue(httpData.company_remark?.id);
		formData.companyRemark.setValue(httpData.company_remark?.company_remark_name);
		formData.contactPersonIds.setValue(httpData.vendor_contact_person?.id);
		formData.contactPerson.setValue(httpData.vendor_contact_person?.person_name);
		formData.deliveryDays.setValue(httpData.delivery_days);
		formData.skuId.setValue(httpData.stock_keeping_unit?.id);
		formData.skuToDu.setValue(httpData.sku_to_du.toString());
		formData.purchasePrice.setValue(httpData.purchase_price.toString());
		formData.pricePerUnit.setValue(httpData.price_unit);

		formData.principalSupplierId.setValue(httpData.principal_supplier_id?.supplier_id);
		formData.principalName.setValue(httpData.principal_name);
		formData.principalIds.setValue(httpData.principal_supplier_id?.id);
		formData.principalContactPersonId.setValue(httpData.principal_contact_person?.id);
		formData.principalContactPersonName.setValue(httpData.principal_contact_person?.person_name);
		formData.manufacturerIds.setValue(httpData.manufacturer_supplier_id?.id);
		formData.manufacturerSupplierId.setValue(httpData.manufacturer_supplier_id?.supplier_id);
		formData.manufacturerName.setValue(httpData.manufacturer_name);
		formData.manufacturerContactPersonId.setValue(httpData.manufacture_contact_person?.id);
		formData.manufacturerContactPersonName.setValue(httpData.manufacture_contact_person?.person_name);

		formData.promotions.setValue([]);
		for (const item of httpData.inventory_item_supplier_promotion_criteria) {
			formData.promotions.controls.push(new FormGroup(PromotionForm.mapFromHttpModel(item, paymentEnumRes)));
		}

		formData.file.setValue(httpData.file_upload ? AttachmentV2ViewModel.mapFromHttpModel(httpData.file_upload) : null);
		//httpData.inventory_item_supplier_promotion_criteria
		return formData;
	}
}

export class PromotionForm implements IPromotion {
	promotionTypeId: FormControl<number | null> = new FormControl(null);
	promotionTypeName: FormControl<string | null> = new FormControl(null);
	paymentMethods: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);
	minimumValue: FormControl<string | null> = new FormControl(null);
	discountRate: FormControl<string | null> = new FormControl(null);
	minimumQuantity: FormControl<string | null> = new FormControl(null);
	freeItems: FormArray<FormGroup<IFreeItem>> = new FormArray<FormGroup<IFreeItem>>([]);

	static createNewForm(itemIDs: any, paymentEnumRes: Array<AutoCompleteOption<any>>) {
		const formData: IPromotion = new PromotionForm();

		formData.promotionTypeId.setValue(null);
		formData.promotionTypeName.setValue(null);
		formData.paymentMethods = new FormArray([
			...paymentEnumRes.map(element => new FormGroup(MasterDataEnumTypeFormV2.mapFromViewModel(element)))
		]);
		formData.minimumValue.setValue(null);
		formData.discountRate.setValue(null);
		formData.minimumQuantity.setValue(null);
		formData.freeItems = new FormArray([new FormGroup(new FreeItemForm(Number(itemIDs)))]);

		return formData;
	}

	static mapFromHttpModel(httpData: IPromotionCriteria, paymentEnumRes: Array<AutoCompleteOption<any>>) {
		const formData: IPromotion = new PromotionForm();

		formData.promotionTypeId.setValue(httpData.promotion_type.id);
		formData.promotionTypeName.setValue(httpData.promotion_type.name);
		formData.paymentMethods = new FormArray([
			...paymentEnumRes.map(
				element =>
					new FormGroup(
						MasterDataEnumTypeFormV2.mapFromViewModel(
							element,
							httpData.payment_method.find(items => items.id === element.id) ? true : false
						)
					)
			)
		]);
		formData.minimumValue.setValue(httpData.minimum_value ? httpData.minimum_value : null);
		formData.discountRate.setValue(httpData.discount_rate ? httpData.discount_rate!.toString() : null);
		formData.minimumQuantity.setValue(httpData.minimum_quantity ? httpData.minimum_quantity : null);

		formData.freeItems.setValue([]);
		for (const item of httpData.inventory_item_supplier_free_items) {
			formData.freeItems.controls.push(new FormGroup(FreeItemForm.mapFromHttpModel(item)));
		}

		return formData;
	}
}

export class MasterDataEnumTypeFormV2 implements IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(httpData: AutoCompleteOption<any>, checked: boolean = false) {
		const formData: IMasterDataEnumTypeV2 = new MasterDataEnumTypeFormV2();

		formData.checked.setValue(checked);
		formData.metaData.setValue(httpData);

		return formData;
	}
}

export class FreeItemForm implements IFreeItem {
	itemId: FormControl<number | null> = new FormControl(null);
	itemNameId: FormControl<number | null> = new FormControl(null);
	itemName: FormControl<string | null> = new FormControl(null);
	qty: FormControl<number | null> = new FormControl(null);
	freeTypeId: FormControl<number | null> = new FormControl(null);
	freeTypeName: FormControl<string | null> = new FormControl(null);

	constructor(itemID: any = null) {
		if (this.freeTypeId.value && itemID) {
			this.itemNameId.setValue(itemID);
		}
	}

	static mapFromHttpModel(httpData: IfreeType) {
		const formData: IFreeItem = new FreeItemForm();

		formData.itemId.setValue(httpData.id);
		formData.itemNameId.setValue(httpData.free_item_name_dto.id);
		formData.itemName.setValue(httpData.free_item_name_dto.name);
		formData.qty.setValue(httpData.quantity ? Number(httpData.quantity) : null);
		formData.freeTypeId.setValue(httpData.free_type.id);
		formData.freeTypeName.setValue(httpData.free_type.name);

		return formData;
	}
}
