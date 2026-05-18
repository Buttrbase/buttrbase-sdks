from setuptools import setup, find_packages

setup(
    name='buttrbase_sdk',
    version='0.1.0',
    packages=find_packages(),
    install_requires=[
        'requests',
    ],
    author="ButtrBase",
    author_email='support@buttrbase.com',
    description='The official Python SDK for the ButtrBase API.',
    long_description=open('README.md').read(),
    long_description_content_type='text/markdown',
    url="https://github.com/buttrbase/buttrbase-platform/tree/master/sdks/python-sdk",
)
