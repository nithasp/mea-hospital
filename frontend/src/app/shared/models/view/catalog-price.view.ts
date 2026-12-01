import { format } from "date-fns";

import { ILab, IMeal, IMedical, IPharmacy, IRediology, IServe } from "../interfaces/http/ICatalogPrices";

// Meal
export class CatelogPriceMealViewModel {
	id: string;
	title: string;
	price: number;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
	category: string;
	sub_category: string;

	static mapFromHttpModel(httpData: IMeal): CatelogPriceMealViewModel {
		const viewData = new CatelogPriceMealViewModel();
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.price = parseFloat(httpData.price);
		viewData.start_date = format(new Date(httpData.start_date), "yyyy-MM-dd");
		viewData.end_date = format(new Date(httpData.end_date), "yyyy-MM-dd");
		viewData.status = httpData.status;
		viewData.created_at = format(new Date(httpData.created_at), "yyyy-MM-dd");
		viewData.updated_at = format(new Date(httpData.updated_at), "yyyy-MM-dd");
		viewData.category = httpData.meal_category.title;
		viewData.sub_category = httpData.meal_category.sub_title;
		return viewData;
	}
}

// Radiology
export class CatelogPriceRediologyViewModel {
	id: string;
	title: string;
	price: number;
	investigate_type: string;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;

	static mapFromHttpModel(httpData: IRediology): CatelogPriceRediologyViewModel {
		const viewData = new CatelogPriceRediologyViewModel();
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.price = parseFloat(httpData.price);
		viewData.investigate_type = httpData.investigate_type;
		viewData.start_date = format(new Date(httpData.start_date), "yyyy-MM-dd");
		viewData.end_date = format(new Date(httpData.end_date), "yyyy-MM-dd");
		viewData.status = httpData.status;
		viewData.created_at = format(new Date(httpData.created_at), "yyyy-MM-dd");
		viewData.updated_at = format(new Date(httpData.updated_at), "yyyy-MM-dd");

		return viewData;
	}
}

// Serve
export class CatelogPriceServeViewModel {
	id: string;
	title: string;
	price: number;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
	category: string;
	sub_category: string;

	static mapFromHttpModel(httpData: IServe): CatelogPriceServeViewModel {
		const viewData = new CatelogPriceServeViewModel();
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.price = parseFloat(httpData.price);
		viewData.category = httpData.serve_category.title;
		viewData.sub_category = httpData.serve_category.sub_title;
		viewData.start_date = format(new Date(httpData.start_date), "yyyy-MM-dd");
		viewData.end_date = format(new Date(httpData.end_date), "yyyy-MM-dd");
		viewData.status = httpData.status;
		viewData.created_at = format(new Date(httpData.created_at), "yyyy-MM-dd");
		viewData.updated_at = format(new Date(httpData.updated_at), "yyyy-MM-dd");

		return viewData;
	}
}

// Lab
export class CatelogPriceLabViewModel {
	id: string;
	title: string;
	description: string;
	price: number;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;

	static mapFromHttpModel(httpData: ILab): CatelogPriceLabViewModel {
		const viewData = new CatelogPriceLabViewModel();
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.price = parseFloat(httpData.price);
		viewData.description = httpData.specimen_type;
		viewData.start_date = format(new Date(httpData.start_date), "yyyy-MM-dd");
		viewData.end_date = format(new Date(httpData.end_date), "yyyy-MM-dd");
		viewData.status = httpData.status;
		viewData.created_at = format(new Date(httpData.created_at), "yyyy-MM-dd");
		viewData.updated_at = format(new Date(httpData.updated_at), "yyyy-MM-dd");

		return viewData;
	}
}

// Pharmacy
export class CatelogPricePharmacyViewModel {
	id: string;
	title: string;
	dispensing_unit: string;
	price: number;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
	category: string;
	sub_category: string;

	static mapFromHttpModel(httpData: IPharmacy): CatelogPricePharmacyViewModel {
		const viewData = new CatelogPricePharmacyViewModel();
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.price = parseFloat(httpData.price);
		viewData.dispensing_unit = httpData.dispensing_unit;
		viewData.category = httpData.pharmacy_category.title;
		viewData.start_date = format(new Date(httpData.start_date), "yyyy-MM-dd");
		viewData.end_date = format(new Date(httpData.end_date), "yyyy-MM-dd");
		viewData.status = httpData.status;
		viewData.created_at = format(new Date(httpData.created_at), "yyyy-MM-dd");
		viewData.updated_at = format(new Date(httpData.updated_at), "yyyy-MM-dd");

		return viewData;
	}
}

// Med
export class CatelogPriceMedViewModel {
	id: string;
	title: string;
	dispensing_unit: string;
	price: number;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;

	static mapFromHttpModel(httpData: IMedical): CatelogPriceMedViewModel {
		const viewData = new CatelogPriceMedViewModel();
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.price = parseFloat(httpData.price);
		viewData.start_date = format(new Date(httpData.start_date), "yyyy-MM-dd");
		viewData.end_date = format(new Date(httpData.end_date), "yyyy-MM-dd");
		viewData.status = httpData.status;
		viewData.created_at = format(new Date(httpData.created_at), "yyyy-MM-dd");
		viewData.updated_at = format(new Date(httpData.updated_at), "yyyy-MM-dd");

		return viewData;
	}
}
