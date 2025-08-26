import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { IPrFavoriteItemForm } from "@shared/models/forms/pr-favorite.form";
import { PrFavoriteViewModel } from "@shared/models/view/pr-favorite.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Injectable()
export class FavoritesDialogHelper {
	constructor(private _translocoService: TranslocoService) {}
	getTableColumnHeaders(): Array<ITableColumn<PrFavoriteViewModel>> {
		const columns: Array<ITableColumn<PrFavoriteViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("favorite_name", {}, "inventoryPurchaseRequest"),
				valueFieldPath: ["name"],
				fieldId: "favorite_name",
				width: "20%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("purchase_request_items", {}, "inventoryPurchaseRequest"),
				fieldId: "purchase_request_items",
				width: "80%"
			}
		];

		return columns;
	}

	getTableFormColumnHeaders(): Array<ITableColumn<FormGroup<IPrFavoriteItemForm>>> {
		const columns: Array<ITableColumn<FormGroup<IPrFavoriteItemForm>>> = [
			{
				columnLabel: of("#"),
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_id_item_name", {}, "inventoryPurchaseRequest"),
				fieldId: "item_id_item_name",
				width: "64%",
				class: "[&:not(th)]:!pt-[18px]"
			},
			{
				columnLabel: this._translocoService.selectTranslate("inventory_type", {}, "inventoryPurchaseRequest"),
				fieldId: "inventory_type",
				width: "10%",
				formatter(rowData: FormGroup<IPrFavoriteItemForm>, colDef) {
					return rowData.value.metaData?.inventory_type?.name;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("required_qty_du", {}, "inventoryPurchaseRequest"),
				fieldId: "required_qty_du",
				width: "20%",
				class: "[&:not(th)]:!pt-[18px]"
			},
			{
				columnLabel: of(""),
				fieldId: "action",
				width: "3%"
			}
		];

		return columns;
	}

	getMockData() {
		const mockPrFavoriteViewModels: PrFavoriteViewModel[] = [
			{
				id: 1,
				name: "Emergency Lab Supplies",
				purchase_request_items: [
					{
						id: 101,
						name: "Blood Test Kit",
						qty: 20,
						type: "lab",
						type_id: 0
					},
					{
						id: 102,
						name: "Urine Test Strip",
						qty: 50,
						type: "lab",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 101, value: "Blood Test Kit x 20", iconPrefix: "erlenmeyer-flask" },
					{ id: 102, value: "Urine Test Strip x 50", iconPrefix: "erlenmeyer-flask" }
				]
			},
			{
				id: 2,
				name: "Pharmacy Medication Stock",
				purchase_request_items: [
					{
						id: 103,
						name: "Paracetamol",
						qty: 100,
						type: "medication",
						type_id: 0
					},
					{
						id: 104,
						name: "Ibuprofen",
						qty: 80,
						type: "medication",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 103, value: "Paracetamol x 100", iconPrefix: "capsule-pill" },
					{ id: 104, value: "Ibuprofen x 80", iconPrefix: "capsule-pill" }
				]
			},
			{
				id: 3,
				name: "Nutrition Pack",
				purchase_request_items: [
					{
						id: 105,
						name: "Protein Powder",
						qty: 30,
						type: "nutrition",
						type_id: 0
					},
					{
						id: 106,
						name: "Energy Drink",
						qty: 60,
						type: "nutrition",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 105, value: "Protein Powder x 30", iconPrefix: "hot_meal" },
					{ id: 106, value: "Energy Drink x 60", iconPrefix: "hot_meal" }
				]
			},
			{
				id: 4,
				name: "Surgical Procedure Kit",
				purchase_request_items: [
					{
						id: 107,
						name: "Surgical Gloves",
						qty: 200,
						type: "procedure",
						type_id: 0
					},
					{
						id: 108,
						name: "Sterile Scissors",
						qty: 10,
						type: "procedure",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 107, value: "Surgical Gloves x 200", iconPrefix: "injection" },
					{ id: 108, value: "Sterile Scissors x 10", iconPrefix: "injection" }
				]
			},
			{
				id: 5,
				name: "Radiology Package",
				purchase_request_items: [
					{
						id: 109,
						name: "X-Ray Film",
						qty: 40,
						type: "radiology",
						type_id: 0
					},
					{
						id: 110,
						name: "Radiation Shield",
						qty: 5,
						type: "radiology",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 109, value: "X-Ray Film x 40", iconPrefix: "x-ray-symbol" },
					{ id: 110, value: "Radiation Shield x 5", iconPrefix: "x-ray-symbol" }
				]
			},
			{
				id: 6,
				name: "Custom Supplies Order",
				purchase_request_items: [
					{
						id: 111,
						name: "Custom Equipment A",
						qty: 10,
						type: "custom",
						type_id: 0
					},
					{
						id: 112,
						name: "Custom Tool B",
						qty: 15,
						type: "custom",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 111, value: "Custom Equipment A x 10", iconPrefix: "custom" },
					{ id: 112, value: "Custom Tool B x 15", iconPrefix: "custom" }
				]
			},
			{
				id: 7,
				name: "Hospital Supply Order",
				purchase_request_items: [
					{
						id: 113,
						name: "Bandages",
						qty: 500,
						type: "supply",
						type_id: 0
					},
					{
						id: 114,
						name: "Syringes",
						qty: 300,
						type: "supply",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 113, value: "Bandages x 500", iconPrefix: "supply" },
					{ id: 114, value: "Syringes x 300", iconPrefix: "supply" }
				]
			},
			{
				id: 8,
				name: "Lab Equipment Set",
				purchase_request_items: [
					{
						id: 115,
						name: "Microscope",
						qty: 5,
						type: "lab",
						type_id: 0
					},
					{
						id: 116,
						name: "Test Tubes",
						qty: 200,
						type: "lab",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 115, value: "Microscope x 5", iconPrefix: "erlenmeyer-flask" },
					{ id: 116, value: "Test Tubes x 200", iconPrefix: "erlenmeyer-flask" }
				]
			},
			{
				id: 9,
				name: "Emergency Medications",
				purchase_request_items: [
					{
						id: 117,
						name: "Adrenaline",
						qty: 20,
						type: "medication",
						type_id: 0
					},
					{
						id: 118,
						name: "Atropine",
						qty: 30,
						type: "medication",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 117, value: "Adrenaline x 20", iconPrefix: "capsule-pill" },
					{ id: 118, value: "Atropine x 30", iconPrefix: "capsule-pill" }
				]
			},
			{
				id: 10,
				name: "Outpatient Procedure Kit",
				purchase_request_items: [
					{
						id: 119,
						name: "Sterile Gloves",
						qty: 100,
						type: "procedure",
						type_id: 0
					},
					{
						id: 120,
						name: "Surgical Tape",
						qty: 200,
						type: "procedure",
						type_id: 0
					}
				],
				purchase_request_item_chips: [
					{ id: 119, value: "Sterile Gloves x 100", iconPrefix: "injection" },
					{ id: 120, value: "Surgical Tape x 200", iconPrefix: "injection" }
				]
			}
		];

		return of({
			content: mockPrFavoriteViewModels,
			pageable: {
				sort: {
					empty: false,
					sorted: true,
					unsorted: false
				},
				offset: 0,
				page_number: 0,
				page_size: 15,
				paged: true,
				unpaged: false
			},
			total_elements: 7,
			total_pages: 1,
			last: true,
			size: 15,
			number: 0,
			sort: {
				empty: false,
				sorted: true,
				unsorted: false
			},
			number_of_elements: 7,
			first: true,
			empty: false
		});
	}
}
