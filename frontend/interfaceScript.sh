#!/bin/bash

# Function to check if a file exists
file_exists() {
  if [ -f "$1" ]; then
    echo -e "\e[31mError:\e[0m File already exists: $1. Skipping write operation."
    return 0
  else
    return 1
  fi
}

# Function to create content and write to file if it doesn't exist
write_content() {
  if file_exists "$2"; then
    return
  fi
  echo "$1" > "$2"
  echo -e "\e[32mSuccess:\e[0m File written: $2"
}

# Get the name from user input
read -p "Enter the name (e.g., PatientOrder) in PascalCase: " NAME

# Check if the input is empty
if [ -z "$NAME" ]; then
  echo -e "\e[31mError:\e[0m No input provided. Exiting script."
  exit 1
fi

# Convert the name to lowercase and in snake case (patient-order)
LOWER_SNAKE_CASE=$(echo "$NAME" | sed 's/\(.\)\([A-Z]\)/\1-\2/g' | tr '[:upper:]' '[:lower:]')

INTERFACE_LOCATION="src/app/shared/models/interfaces/http/I${NAME}.ts"
VIEW_LOCATION="src/app/shared/models/view/${LOWER_SNAKE_CASE}.view.ts"
FORM_LOCATION="src/app/shared/models/forms/${LOWER_SNAKE_CASE}.form.ts"
PAYLOAD_LOCATION="src/app/shared/models/payload/${LOWER_SNAKE_CASE}.payload.ts"

# Content for interface file
I_NAME_CONTENT="import { IConcurrencyRequestV2 } from \"../base/IConcurrencyV2\";

export interface I${NAME} extends IConcurrencyRequestV2 {
	
}"

# Content for view file
VIEW_NAME_CONTENT="import { ConcurrencyRequestV2 } from \"../computed-classes/concurrencyV2\";
import { I${NAME} } from \"../interfaces/http/I${NAME}\";
import { formatLocalDateTime } from \"@shared/functions/date.functions\";

export class ${NAME}ViewModel extends ConcurrencyRequestV2 {

	static mapFromHttpModel(httpData: I${NAME}): ${NAME}ViewModel {
		const viewData = new ${NAME}ViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, \"DD-MM-YYYY, HH:mm\") : \"\";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, \"DD-MM-YYYY, HH:mm\") : \"\";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}"

# Content for form file
FORM_NAME_CONTENT="import { FormControl, FormGroup } from \"@angular/forms\";

import { ${NAME}ViewModel } from \"../view/${LOWER_SNAKE_CASE}.view\";

interface I${NAME}Form {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class ${NAME}Form implements I${NAME}Form {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class ${NAME}FormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: ${NAME}ViewModel): ${NAME}FormModel {
		const formData = new ${NAME}FormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}"

# Content for payload file
PAYLOAD_NAME_CONTENT="import { ${NAME}FormModel } from \"../forms/${LOWER_SNAKE_CASE}.form\";

export class ${NAME}Payload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: ${NAME}FormModel): ${NAME}Payload {
		const payload = new ${NAME}Payload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}"

# Call the function to create or skip file creation based on existence
write_content "$I_NAME_CONTENT" "$INTERFACE_LOCATION"
write_content "$VIEW_NAME_CONTENT" "$VIEW_LOCATION"
write_content "$FORM_NAME_CONTENT" "$FORM_LOCATION"
write_content "$PAYLOAD_NAME_CONTENT" "$PAYLOAD_LOCATION"
