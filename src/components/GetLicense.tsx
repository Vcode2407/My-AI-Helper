import { Dispatch, SetStateAction } from "react";

interface GetLicenseProps {
  buttonText?: string;
  buttonClassName?: string;
  setState?: Dispatch<SetStateAction<boolean>>;
}

export const GetLicense = ({ buttonText: _buttonText, buttonClassName: _buttonClassName, setState: _setState }: GetLicenseProps) => {
  return null;
};
