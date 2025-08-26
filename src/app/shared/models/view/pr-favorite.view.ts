import { IChipSet } from "@ui/chips/chips.interfaces";
import { IPrFavorite } from "../interfaces/http/IPrFavorite";

export class PrFavoriteViewModel {
	id: number;
	name: string;
	purchase_request_items: PurchaseRequestItemViewModel[];
	purchase_request_item_chips: IChipSet[];

	static mapFromHttpModel(httpData: IPrFavorite | any): PrFavoriteViewModel {
		const viewData: PrFavoriteViewModel = new PrFavoriteViewModel();

		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.purchase_request_items = httpData.purchase_order_items.map((element: any) =>
			PurchaseRequestItemViewModel.mapFromHttpModel(element)
		);
		viewData.purchase_request_item_chips = viewData.purchase_request_items.map(element => {
			const chip: IChipSet = {
				id: element.id,
				value: `${element.name} x ${element.qty}`,
				iconPrefix: "custom"
			};

			switch (element.type) {
				case "lab": {
					chip.iconPrefix = "erlenmeyer-flask";
					break;
				}
				case "medication": {
					chip.iconPrefix = "capsule-pill";
					break;
				}
				case "nutrition": {
					chip.iconPrefix = "hot_meal";
					break;
				}
				case "procedure": {
					chip.iconPrefix = "injection";
					break;
				}
				case "radiology": {
					chip.iconPrefix = "x-ray-symbol";
					break;
				}
				case "supply": {
					chip.iconPrefix = "supply";
					break;
				}
			}

			return chip;
		});

		return viewData;
	}
}

export class PurchaseRequestItemViewModel {
	id: number;
	name: string;
	qty: number;
	type: string;
	type_id: number;
	//  "custom", "lab", "medication", "nutrition", "procedure", "radiology", "supply"

	static mapFromHttpModel(httpData: any) {
		const viewData: PurchaseRequestItemViewModel = new PurchaseRequestItemViewModel();

		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.qty = httpData.qty;
		viewData.type = httpData.type;
		viewData.type_id = httpData.typeId;

		return viewData;
	}
}
