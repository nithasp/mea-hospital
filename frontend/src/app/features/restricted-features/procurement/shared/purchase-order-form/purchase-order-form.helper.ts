import { of } from "rxjs";

import { ElementRef, Injectable, TemplateRef } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { ItemFormModel } from "@shared/models/forms/procurement-incoming-pr.form";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { getTranslatedText } from "@shared/functions";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { VatTypeEnum } from "@shared/enums/vat-type.enum";
import {
	getDiscountPerBill,
	getNetTotal,
	getOriginalVat
} from "@shared/functions/procurement-incoming-pr-utility.function";

@Injectable()
export class PurchaseOrderFormHelper {
	constructor(private _translocoService: TranslocoService, private _pricePipe: PricePipe) {}

	getTableFormColumnHeaders(
		actionTemplate: TemplateRef<ElementRef<HTMLElement>>,
		vatCharge: number
	): Array<ITableColumn<FormGroup<ItemFormModel>>> {
		const self = this;

		const columns: Array<ITableColumn<FormGroup<ItemFormModel>>> = [
			{
				columnLabel: of("#"),
				fieldId: "index",
				width: "25px",
				type: "sequence"
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_id_item_name", {}, "procurement"),
				fieldId: "item_id_item_name",
				width: "300px"
				// class: "[&:not(th)]:!pt-[18px]"
			},
			{
				columnLabel: this._translocoService.selectTranslate("inventory_type", {}, "procurement"),
				fieldId: "inventory_type",
				width: "94px"
				// formatter(rowData: FormGroup<ItemFormModel>, colDef) {
				// 	return rowData.value.meta_data?.inventory_type?.name;
				// }
			},
			{
				columnLabel: this._translocoService.selectTranslate("erp_his_purchase_type", {}, "procurement"),
				fieldId: "erp_his_purchase_type",
				width: "144px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					return "HIS";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("erp_pr_no", {}, "procurement"),
				fieldId: "erp_pr_no",
				width: "74px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("erp_group_id", {}, "procurement"),
				fieldId: "erp_group_id",
				width: "80px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return rowData.value.meta_data?.inventory_item_info?.erp_item_group_id;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("gl_id", {}, "procurement"),
				fieldId: "gl_id",
				width: "54px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return rowData.value.meta_data?.inventory_item_info?.gl_id;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("qty_sku", {}, "procurement"),
				fieldId: "qty_sku",
				width: "64px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("sku", {}, "procurement"),
				fieldId: "sku",
				width: "40px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					return getTranslatedText(
						self._translocoService,
						rowData.value.meta_data?.inventory_item_supplier?.stock_keeping_unit?.unit_english!,
						rowData.value.meta_data?.inventory_item_supplier?.stock_keeping_unit?.unit_local!
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("sku_du", {}, "procurement"),
				fieldId: "sku_du",
				width: "62px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					return rowData.value.meta_data?.inventory_item_supplier?.sku_to_du
						? `1/${rowData.value.meta_data?.inventory_item_supplier?.sku_to_du}`
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("qty_du", {}, "procurement"),
				fieldId: "qty_du",
				width: "64px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					return (
						Number(rowData.value.qty ?? 0) * Number(rowData.value.meta_data?.inventory_item_supplier?.sku_to_du ?? 0)
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("du", {}, "procurement"),
				fieldId: "du",
				width: "40px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					return getTranslatedText(
						self._translocoService,
						rowData.value.meta_data?.unit_du?.unit_english!,
						rowData.value.meta_data?.unit_du?.unit_local!
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_unit_du", {}, "procurement"),
				fieldId: "price_unit_du",
				width: "106px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return self._pricePipe.transform(rowData.value.meta_data?.inventory_item_supplier?.purchase_price ?? 0);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("ref_price", {}, "procurement"),
				fieldId: "ref_price",
				width: "64px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return self._pricePipe.transform(rowData.value.meta_data?.inventory_item_info?.reference_price ?? 0);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_unit_sku", {}, "procurement"),
				fieldId: "price_unit_sku",
				width: "106px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return self._pricePipe.transform(rowData.value.meta_data?.inventory_item_supplier?.price_unit ?? 0);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_sku", {}, "procurement"),
				fieldId: "price_sku",
				width: "80px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return self._pricePipe.transform(rowData.value.sub_total ?? 0);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("percent_discount", {}, "procurement"),
				fieldId: "percent_discount",
				width: "80px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return rowData.value.meta_data?.promotion_discount_percent
						? Number(rowData.value.sub_total) >= (rowData.value.meta_data?.promotion_discount_minimum_amount ?? 0)
							? rowData.value.meta_data?.promotion_discount_percent
							: "-"
						: "-";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("discount_rate", {}, "procurement"),
				fieldId: "discount_rate",
				width: "88px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return self._pricePipe.transform(rowData.value.discount_per_bills ?? 0);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("net_total", {}, "procurement"),
				fieldId: "net_total",
				width: "88px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return self._pricePipe.transform(rowData.value.net_total ?? 0);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("asset_no", {}, "procurement"),
				fieldId: "asset_no",
				width: "80px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("part_no", {}, "procurement"),
				fieldId: "part_no",
				width: "80px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("principal", {}, "procurement"),
				fieldId: "principal",
				width: "140px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return rowData.value.meta_data?.inventory_item_supplier?.principal_name;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("manufacturer", {}, "procurement"),
				fieldId: "manufacturer",
				width: "140px",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return rowData.value.meta_data?.inventory_item_supplier?.manufacturer_name;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("amount_sku", {}, "procurement"),
				fieldId: "amount_sku",
				width: "140px",
				pinned: "right",
				class: "align-right",
				formatter(rowData: FormGroup<ItemFormModel>, colDef) {
					if (rowData.value.is_free_item) {
						return " ";
					}

					return self._pricePipe.transform(rowData.value.sub_total ?? 0);
				}
			},
			{
				columnLabel: of(""),
				fieldId: "action",
				width: "120px",
				pinned: "right",
				cellTemplate: actionTemplate
			}
		];

		return columns;
	}
}
