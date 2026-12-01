import { OperationalAreaAccessKeysEnum } from "@shared/enums/operational-area-access-keys.enum";
import { IOperationalArea, ISubOperationalArea, IUserRoleAccess } from "@shared/models/interfaces/http/IOperationalArea";

const initialConfigValue: { [key in OperationalAreaAccessKeysEnum]: boolean } = {
	isViewAccess: false,
	isEditAccess: false,
	isDeleteAccess: false,
	isPrintAccess: false,
	isSearchAccess: false,
	isViewAccessIndeterminate: false,
	isEditAccessIndeterminate: false,
	isSearchAccessIndeterminate: false,
	isDeleteAccessIndeterminate: false,
	isPrintAccessIndeterminate: false,
  isReadAccess: false,
  isWriteAccess: false
};

export class OperationalAreaViewModel {
	id: string;
	title: string;
	isReadAccess: boolean;
	isReadAccessIndeterminate: boolean;
	isWriteAccess: boolean;
	isWriteAccessIndeterminate: boolean;
	tiles: SubOperationalAreaViewModel[];
	config: { [key in OperationalAreaAccessKeysEnum]: boolean };

	static mapFromHttpModel(httpData: IOperationalArea): OperationalAreaViewModel {
		const viewData = new OperationalAreaViewModel();
		viewData.id = httpData.idUlid;
		viewData.title = httpData.title;
		viewData.config = { ...initialConfigValue };
		viewData.tiles = Array.isArray(httpData.tiles)
			? httpData.tiles.map(tile => SubOperationalAreaViewModel.mapFromHttpModel(tile))
			: [];
		viewData.isReadAccess = false;
		viewData.isWriteAccess = false;
		viewData.isReadAccessIndeterminate = false;
		viewData.isWriteAccessIndeterminate = false;
		return viewData;
	}
}

export class SubOperationalAreaViewModel {
	id: string;
	title: string;
	oaId: string;
	isFunctionOa: boolean;
	tiles: FunctionalAreaViewModel[] = [];
	config: { [key in OperationalAreaAccessKeysEnum]: boolean };
	isReadAccess: boolean;
	isWriteAccess: boolean;

	static mapFromHttpModel(httpData: ISubOperationalArea): SubOperationalAreaViewModel {
		const viewData = new SubOperationalAreaViewModel();
		viewData.id = httpData.idUlid;
		viewData.title = httpData.title;
		viewData.oaId = httpData.oaIdUlid;
		viewData.config = { ...initialConfigValue };
		viewData.isFunctionOa = false;
		viewData.isWriteAccess = Boolean(httpData.isWriteAccess);
		viewData.isReadAccess = Boolean(httpData.isReadAccess);
		if (httpData?.functions?.length)
			viewData.tiles = httpData.functions.length
				? httpData.functions.map(item => FunctionalAreaViewModel.mapFromHttpModel(item))
				: [];
		return viewData;
	}
}

export class FunctionalAreaViewModel {
	id: string;
	title: string;
	oaId: string;
	oaTileId: string;
	isFunctionOa: boolean;
	config: { [key in OperationalAreaAccessKeysEnum]: boolean };
	isReadAccess?: boolean;
	isWriteAccess?: boolean;

	static mapFromHttpModel(httpData: ISubOperationalArea): FunctionalAreaViewModel {
		const viewData = new FunctionalAreaViewModel();
		viewData.id = httpData?.idUlid;
		viewData.title = httpData?.title;
		viewData.oaTileId = httpData?.oaTileIdUlid;
		viewData.oaId = httpData?.oaIdUlid;
		viewData.config = { ...initialConfigValue };
		viewData.isFunctionOa = true;
		viewData.isWriteAccess = httpData?.isWriteAccess as boolean;
		viewData.isReadAccess = httpData?.isReadAccess as boolean;
		return viewData;
	}
}

export class userRoleAccessViewModel {
	staffId: string;
	institutions: SubUserRoleAccessViewModel[];

  static mapFromHttpModel(httpData: IUserRoleAccess): userRoleAccessViewModel {
		const viewData = new userRoleAccessViewModel();
		viewData.staffId = httpData?.staffId;
		viewData.institutions = httpData?.institutions;
		return viewData;
	}
}

export class SubUserRoleAccessViewModel {
  msoTitle: string;
	teams: string[];
	count?: number;
	attachedOas: { [key in OperationalAreaAccessKeysEnum]: boolean };
}
