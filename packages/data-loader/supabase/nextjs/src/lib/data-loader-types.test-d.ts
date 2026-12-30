import type { ReactElement } from 'react';

import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from 'database.types';
import { describe, expectTypeOf, test } from 'vitest';

import { ClientDataLoader } from './ClientDataLoader';
import { ServerDataLoader } from './ServerDataLoader';
import { useSupabaseQuery } from './use-supabase-query';

type DatabaseV14 = Database & {
  __InternalSupabase: {
    PostgrestVersion: '14.5';
  };
};

type Client = SupabaseClient<Database>;
type ClientV14 = SupabaseClient<DatabaseV14>;
type ClientWithExplicitVersion = SupabaseClient<
  Database,
  { PostgrestVersion: '14.5' }
>;

declare const element: ReactElement;

describe('@makerkit/data-loader-supabase-nextjs PostgrestVersion compatibility', () => {
  test('ServerDataLoader accepts PostgrestVersion 14.5 and preserves typed data', () => {
    const renderV14 = (client: ClientV14) =>
      ServerDataLoader({
        client,
        table: 'tasks',
        select: 'id, name',
        children: ({ data }) => {
          expectTypeOf(data).not.toBeAny();
          expectTypeOf(data).toEqualTypeOf<
            Array<{ id: number; name: string }>
          >();

          return element;
        },
      });

    const renderSpread = (client: ClientWithExplicitVersion) =>
      ServerDataLoader({
        client,
        table: 'users',
        select: 'id, ...tasks(name)',
        children: ({ data }) => {
          expectTypeOf(data).not.toBeAny();
          expectTypeOf(data).toEqualTypeOf<
            Array<{ id: string; name: string[] }>
          >();

          return element;
        },
      });

    const renderLegacy = (client: Client) =>
      ServerDataLoader({
        client,
        table: 'tasks',
        select: 'id, name',
        children: ({ data }) => {
          expectTypeOf(data).not.toBeAny();
          expectTypeOf(data).toEqualTypeOf<
            Array<{ id: number; name: string }>
          >();

          return element;
        },
      });

    expectTypeOf(renderV14).toBeFunction();
    expectTypeOf(renderSpread).toBeFunction();
    expectTypeOf(renderLegacy).toBeFunction();
  });

  test('ClientDataLoader accepts PostgrestVersion 14.5 and preserves typed data', () => {
    const renderV14 = (client: ClientV14) =>
      ClientDataLoader({
        client,
        table: 'tasks',
        select: 'id, name',
        children: ({ result }) => {
          expectTypeOf(result.data).not.toBeAny();
          expectTypeOf(result.data).toEqualTypeOf<
            Array<{ id: number; name: string }>
          >();

          return element;
        },
      });

    const renderSpread = (client: ClientWithExplicitVersion) =>
      ClientDataLoader({
        client,
        table: 'users',
        select: 'id, ...tasks(name)',
        children: ({ result }) => {
          expectTypeOf(result.data).not.toBeAny();
          expectTypeOf(result.data).toEqualTypeOf<
            Array<{ id: string; name: string[] }>
          >();

          return element;
        },
      });

    expectTypeOf(renderV14).toBeFunction();
    expectTypeOf(renderSpread).toBeFunction();
  });

  test('useSupabaseQuery accepts PostgrestVersion 14.5 and preserves typed data', () => {
    const queryV14 = (client: ClientV14) =>
      useSupabaseQuery({
        client,
        table: 'tasks',
        select: 'id, name',
      });

    const querySpread = (client: ClientWithExplicitVersion) =>
      useSupabaseQuery({
        client,
        table: 'users',
        select: 'id, ...tasks(name)',
      });

    type DataV14 = ReturnType<typeof queryV14>['data'];
    type DataSpread = ReturnType<typeof querySpread>['data'];

    expectTypeOf<DataV14>().not.toBeAny();
    expectTypeOf<DataV14>().toEqualTypeOf<
      Array<{ id: number; name: string }>
    >();
    expectTypeOf<DataSpread>().not.toBeAny();
    expectTypeOf<DataSpread>().toEqualTypeOf<
      Array<{ id: string; name: string[] }>
    >();
  });
});
