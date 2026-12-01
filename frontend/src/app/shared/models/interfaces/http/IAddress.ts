import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IAddress extends IConcurrencyRequest {
	id: number;
	msoIdUlid: string; // hospital or clinic id
	addressIdUlid: string;
	addressType: IMasterData;
	otherLabel: string;
	idUlid: string;
	line1: string;
	line2: string;
	line3: string;
	subDistrictIdUlid: string;
	subDistrictTitle: string;
	subDistrictThaiTitle: string;
	districtIdUlid: string;
	districtTitle: string;
	districtThaiTitle: string;
	provinceIdUlid: string;
	provinceTitle: string;
	provinceThaiTitle: string;
	countryIdUlid: string;
	countryTitle: string;
	countryThaiTitle: string;
	postalCode: string;
	isPrimaryAddress: boolean;
	updatedBy?: IRecordedBy;
}

export interface IAddressEntity {
	idUlid: string;
	title: string;
	thaiTitle: string;
	countryIdUlid: string;
	provinceIdUlid: string;
	districtIdUlid: string;
	zipcode: string;
	province: IAddressEntityProvince;
	district: IAddressEntityDistrict;
}

export interface IAddressEntityDistrict {
	idUlid: string;
	title: string;
	thaiTitle: string;
	provinceIdUlid: string;
	countryIdUlid: string;
}

export interface IAddressEntityProvince {
	idUlid: string;
	title: string;
	thaiTitle: string;
	countryIdUlid: string;
}
