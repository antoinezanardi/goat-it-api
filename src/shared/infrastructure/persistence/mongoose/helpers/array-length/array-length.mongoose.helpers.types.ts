type MongooseArrayLengthValidator = {
  validator: (value: readonly unknown[]) => boolean;
  message: string;
};

export type { MongooseArrayLengthValidator };