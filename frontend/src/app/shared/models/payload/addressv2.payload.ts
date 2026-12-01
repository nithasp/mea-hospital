import { AddressV2FormModel } from "../forms/addressv2.form";

export class AddressV2Payload {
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

	static mapFromFormModel(formData: AddressV2FormModel): AddressV2Payload {
		const payload = new AddressV2Payload();

		payload.address_line_one = formData.address_line_one;
		payload.address_line_two = formData.address_line_two;
		payload.country = formData.country;
		payload.country_uuid = formData.country_uuid;
		payload.district = formData.district;
		payload.district_uuid = formData.district_uuid;
		payload.sub_district = formData.sub_district;
		payload.sub_district_uuid = formData.sub_district_uuid;
		payload.postal_code = formData.postal_code;
		payload.postal_code_uuid = formData.postal_code_uuid;
		payload.province = formData.province;
		payload.province_uuid = formData.province_uuid;
		payload.contact = formData.contact;
		payload.email = formData.email;
		return payload;
	}
}
