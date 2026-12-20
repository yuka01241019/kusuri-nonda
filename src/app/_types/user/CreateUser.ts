export type CreateUserRequest = {
  supabaseUserId: string;
};

// GETのレスポンス
export type GetUserResponse = {
  user: {
    id: number;
    supabaseUserId: string;
    createdAt: string;
    updatedAt: string;
  };
};
