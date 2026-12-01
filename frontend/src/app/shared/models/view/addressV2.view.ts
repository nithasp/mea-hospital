import { IAddressV2 } from "../interfaces/http/IAddressV2";

export class AddressV2ViewModal {
	address_line_one: string;
	address_line_two: string;
	country: string;
	country_uuid: string;
	district: string;
	district_uuid: string;
	sub_district: string;
	sub_district_uuid: string;
	postal_code: string;
	postal_code_uuid: string;
	province: string;
	province_uuid: string;
	contact: number;
	email: string;

	static mapFromHttpModel(httpData: IAddressV2): AddressV2ViewModal {
		const viewData = new AddressV2ViewModal();

		viewData.address_line_one = httpData.address_line_one;
		viewData.address_line_two = httpData.address_line_two;
		viewData.country = httpData.country;
		viewData.country_uuid = httpData.country_uuid;
		viewData.district = httpData.district;
		viewData.district_uuid = httpData.district_uuid;
		viewData.sub_district = httpData.sub_district;
		viewData.sub_district_uuid = httpData.sub_district_uuid;
		viewData.postal_code = httpData.postal_code;
		viewData.postal_code_uuid = httpData.postal_code_uuid;
		viewData.province = httpData.province;
		viewData.province_uuid = httpData.province_uuid;
		viewData.contact = httpData.contact;
		viewData.email = httpData.email;

		return viewData;
	}
}
